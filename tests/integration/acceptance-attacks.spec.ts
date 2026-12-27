import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Ataques contra la aceptación de colaboraciones y ofertas (hallazgos C1, C2 y M3 de la auditoría de 2026-12-27).
 * Ver supabase/migrations/20261228100000_acceptance_turn_and_amount.sql.
 *
 * SOLO se ejecuta contra un Supabase LOCAL: crea y borra cuentas. Con cualquier otra URL (la base compartida incluida)
 * se salta entero, aunque haya credenciales.
 */
const URL_ = process.env.SUPABASE_URL ?? ''
const ANON = process.env.SUPABASE_ANON_KEY ?? ''
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(URL_)

type Actor = { client: SupabaseClient; userId: string; rowId: string }
type Role = 'creator' | 'partner'

describe.skipIf(!isLocal || !ANON || !SERVICE)('ataques a la aceptación (solo Supabase local)', () => {
  let admin: SupabaseClient
  let creator: Actor
  let partner: Actor
  let conversationId: string
  const userIds: string[] = []
  const run = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  async function makeActor(role: Role): Promise<Actor> {
    const email = `ataque.${role}.${run}@audit.test`
    const password = `Solo-local-${run}`
    const created = await admin.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { role, name: `Ataque ${role}`, full_name: `Ataque ${role}` }
    })
    if (created.error) throw created.error
    const userId = created.data.user.id
    userIds.push(userId)
    const client = createClient(URL_, ANON, { auth: { persistSession: false } })
    const session = await client.auth.signInWithPassword({ email, password })
    if (session.error) throw session.error
    const row = await admin.from(role === 'creator' ? 'creators' : 'partners').select('id').eq('profile_id', userId).single()
    if (row.error) throw row.error
    return { client, userId, rowId: (row.data as { id: string }).id }
  }

  beforeAll(async () => {
    admin = createClient(URL_, SERVICE, { auth: { persistSession: false } })
    creator = await makeActor('creator')
    partner = await makeActor('partner')
    const [one, two] = [creator.userId, partner.userId].sort()
    const conv = await admin.from('conversations').insert({ participant_one_id: one, participant_two_id: two }).select('id').single()
    if (conv.error) throw conv.error
    conversationId = (conv.data as { id: string }).id
  })

  afterAll(async () => {
    if (!admin) return
    if (creator) await admin.from('collaborations').delete().eq('creator_id', creator.rowId)
    for (const id of userIds) await admin.auth.admin.deleteUser(id)
  })

  const actor = (role: Role) => (role === 'creator' ? creator : partner)
  const other = (role: Role): Role => (role === 'creator' ? 'partner' : 'creator')

  /** Inserta con la sesión de quien propone, igual que la app. */
  async function request(by: Role, budgetCents: number | null) {
    const brief = `[ataque] ${run} ${Math.random()}`
    const res = await actor(by).client.from('collaborations').insert({
      creator_id: creator.rowId, partner_id: partner.rowId, initiated_by: by, brief, budget_cents: budgetCents
    } as never).select('id').single()
    if (res.error) throw res.error
    return (res.data as { id: string }).id
  }
  const counter = (by: Role, id: string, budgetCents: number, extra: Record<string, unknown> = {}) =>
    actor(by).client.from('collaboration_offers').insert({ collaboration_id: id, proposed_by: by, budget_cents: budgetCents, ...extra } as never)
  const accept = (by: Role, id: string, amount: number | null) =>
    actor(by).client.rpc('accept_collaboration_request', { p_collaboration_id: id, p_agreed_budget_cents: amount })
  async function state(id: string) {
    const { data, error } = await admin.from('collaborations').select('status, budget_cents').eq('id', id).single()
    if (error) throw error
    return data as { status: string; budget_cents: number | null }
  }

  describe.each<Role>(['partner', 'creator'])('C1: nadie acepta su propia propuesta (%s)', (by) => {
    it('quien envía la solicitud no puede aceptarla, ni con importe ni sin él', async () => {
      const id = await request(by, 10_000)
      expect((await accept(by, id, 10_000)).error?.message).toMatch(/la otra parte/i)
      expect((await accept(by, id, null)).error?.message).toMatch(/la otra parte/i)
      expect(await state(id)).toEqual({ status: 'requested', budget_cents: 10_000 })
    })

    it('quien contraoferta no puede aceptar su contraoferta', async () => {
      const id = await request(other(by), 10_000)
      expect((await counter(by, id, 990_000)).error).toBeNull()
      expect((await accept(by, id, 990_000)).error?.message).toMatch(/la otra parte/i)
      expect(await state(id)).toEqual({ status: 'requested', budget_cents: 10_000 })
    })

    it('la cadena completa (aceptar, completar y valorar sin la víctima) se corta en el primer paso', async () => {
      const id = await request(by, 10_000)
      expect((await accept(by, id, null)).error).not.toBeNull()
      expect((await actor(by).client.rpc('mark_collaboration_completed', { p_collaboration_id: id })).error).not.toBeNull()
      expect((await actor(by).client.rpc('submit_collaboration_rating', { p_collaboration_id: id, p_stars: 1, p_comment: null })).error).not.toBeNull()
      const { count } = await admin.from('collaboration_ratings').select('id', { count: 'exact', head: true }).eq('collaboration_id', id)
      expect(count).toBe(0)
    })
  })

  describe('C2: el importe es exactamente el de la propuesta vigente', () => {
    it('una solicitud sin presupuesto no se puede aceptar por un importe inventado', async () => {
      const id = await request('partner', null)
      expect((await accept('creator', id, 77_777_700)).error?.message).toMatch(/no coincide con ninguna propuesta real/i)
      expect(await state(id)).toEqual({ status: 'requested', budget_cents: null })
    })

    it('un importe ya superado por una contraoferta no vale', async () => {
      const id = await request('partner', 50_000)
      expect((await counter('creator', id, 60_000)).error).toBeNull()
      expect((await counter('partner', id, 40_000)).error).toBeNull()
      for (const stale of [50_000, 60_000]) {
        expect((await accept('creator', id, stale)).error?.message).toMatch(/no coincide con ninguna propuesta real/i)
      }
      expect((await state(id)).status).toBe('requested')
    })

    it('si hubo contraofertas hay que decir qué importe se acepta', async () => {
      const id = await request('partner', 50_000)
      expect((await counter('creator', id, 60_000)).error).toBeNull()
      expect((await accept('partner', id, null)).error?.message).toMatch(/indica el importe/i)
      expect((await state(id)).status).toBe('requested')
    })

    it.each([-500, 0])('no se puede crear una solicitud con presupuesto %i', async (amount) => {
      await expect(request('partner', amount)).rejects.toMatchObject({ code: '23514' })
    })

    it('nadie puede fechar su contraoferta para que siempre parezca la última', async () => {
      const id = await request('partner', 50_000)
      const res = await counter('creator', id, 990_000, { created_at: '2099-01-01T00:00:00Z' })
      expect(res.error?.code).toBe('42501')
    })
  })

  describe('lo legítimo sigue funcionando', () => {
    it.each<Role>(['partner', 'creator'])('la otra parte acepta la solicitud de %s, con y sin importe explícito', async (by) => {
      for (const amount of [30_000, null]) {
        const id = await request(by, 30_000)
        expect((await accept(other(by), id, amount)).error).toBeNull()
        expect(await state(id)).toEqual({ status: 'accepted', budget_cents: 30_000 })
      }
    })

    it('tras una contraoferta la acepta quien la recibe y queda ese importe', async () => {
      const id = await request('partner', 50_000)
      expect((await counter('creator', id, 60_000)).error).toBeNull()
      expect((await accept('partner', id, 60_000)).error).toBeNull()
      expect(await state(id)).toEqual({ status: 'accepted', budget_cents: 60_000 })
    })

    it('tras dos contraofertas el turno vuelve a quien empezó recibiendo', async () => {
      const id = await request('partner', 50_000)
      expect((await counter('creator', id, 60_000)).error).toBeNull()
      expect((await counter('partner', id, 55_000)).error).toBeNull()
      expect((await accept('partner', id, 55_000)).error?.message).toMatch(/la otra parte/i)
      expect((await accept('creator', id, 55_000)).error).toBeNull()
      expect(await state(id)).toEqual({ status: 'accepted', budget_cents: 55_000 })
    })

    it('una solicitud sin presupuesto se acepta sin importe', async () => {
      const id = await request('partner', null)
      expect((await accept('creator', id, null)).error).toBeNull()
      expect(await state(id)).toEqual({ status: 'accepted', budget_cents: null })
    })
  })

  it('M3: aceptar y rechazar la misma oferta a la vez deja un único resultado coherente', async () => {
    const problems: string[] = []
    for (let i = 0; i < 40; i++) {
      const offer = await admin.from('offers').insert({
        conversation_id: conversationId, from_profile_id: partner.userId, to_profile_id: creator.userId, proposed_price_cents: 10_000 + i
      }).select('id').single()
      if (offer.error) throw offer.error
      const id = (offer.data as { id: string }).id
      const respond = (yes: boolean) => creator.client.rpc('respond_offer', { p_offer_id: id, p_accept: yes })
      const results = await Promise.all(i % 2 ? [respond(true), respond(false)] : [respond(false), respond(true)])

      const { data: final } = await admin.from('offers').select('status').eq('id', id).single()
      const { count } = await admin.from('collaborations').select('id', { count: 'exact', head: true }).eq('offer_id', id)
      const status = (final as { status: string }).status
      const wins = results.filter((r) => !r.error).length
      if (wins !== 1 || count !== (status === 'accepted' ? 1 : 0)) problems.push(`#${i}: ${wins} éxitos, ${status}, ${count} colaboraciones`)
    }
    expect(problems).toEqual([])
  }, 60_000)
})
