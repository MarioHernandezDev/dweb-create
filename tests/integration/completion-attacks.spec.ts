import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Completar sin haber entregado nada y aprobar publicaciones vacías, llamando a la base de datos sin pasar por la app.
 * Ver supabase/migrations/20261228110000_completion_needs_delivery.sql (pendiente de aplicar en la base real).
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

describe.skipIf(!isLocal || !ANON || !SERVICE)('completar y aprobar exigen una entrega (solo Supabase local)', () => {
  let admin: SupabaseClient
  let creator: Actor
  let partner: Actor
  const userIds: string[] = []
  const run = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  async function makeActor(role: Role): Promise<Actor> {
    const email = `cierre.${role}.${run}@audit.test`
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
  })

  afterAll(async () => {
    if (!admin) return
    if (creator) await admin.from('collaborations').delete().eq('creator_id', creator.rowId)
    for (const id of userIds) await admin.auth.admin.deleteUser(id)
  })

  const complete = (who: Actor, id: string) => who.client.rpc('mark_collaboration_completed', { p_collaboration_id: id })
  const approve = (id: string) => partner.client.rpc('approve_post', { target_post_id: id })
  const statusOf = async (table: 'collaborations' | 'posts', id: string) =>
    ((await admin.from(table).select('status').eq('id', id).single()).data as { status: string }).status

  async function collab(status = 'accepted') {
    const res = await admin.from('collaborations').insert({
      creator_id: creator.rowId, partner_id: partner.rowId, initiated_by: 'partner', brief: `[cierre] ${run}`, budget_cents: 10000, status
    } as never).select('id').single()
    if (res.error) throw res.error
    return (res.data as { id: string }).id
  }
  /** Publicación enviada a revisión con la sesión del creador, igual que la app. */
  async function submitted(collaborationId: string, content: Record<string, string> = {}) {
    const res = await creator.client.from('posts').insert({
      creator_id: creator.rowId, collaboration_id: collaborationId, title: '[cierre] pieza', content_type: 'reel', platform: 'instagram',
      status: 'in_production', due_date: new Date(Date.now() + 86_400_000).toISOString(), ...content
    } as never).select('id').single()
    if (res.error) throw res.error
    const id = (res.data as { id: string }).id
    const sent = await creator.client.from('posts').update({ status: 'ready_for_review' } as never).eq('id', id)
    if (sent.error) throw sent.error
    return id
  }

  it('el creador no completa sin entregas, ni con una pieza que la marca aún no ha aprobado', async () => {
    const id = await collab()
    expect((await complete(creator, id)).error?.message).toMatch(/ninguna entrega aprobada/i)
    await submitted(id, { caption: 'Texto listo' })
    expect((await complete(creator, id)).error?.message).toMatch(/ninguna entrega aprobada/i)
    expect(await statusOf('collaborations', id)).toBe('accepted')
  })

  // Una pieza «publicada» que la marca nunca aprobó no cuenta como entrega, entre por donde entre.
  const ownPost = (status: string, collaborationId: string | null) => creator.client.from('posts').insert({
    creator_id: creator.rowId, collaboration_id: collaborationId, title: '[cierre] ajena', caption: 'Nada que ver', content_type: 'reel', platform: 'instagram',
    status, due_date: new Date().toISOString()
  } as never).select('id').single()

  it('no vale enganchar a la colaboración una publicación personal ya publicada', async () => {
    const id = await collab()
    const own = await ownPost('published', null)
    expect(own.error).toBeNull()
    await creator.client.from('posts').update({ collaboration_id: id } as never).eq('id', (own.data as unknown as { id: string }).id)
    expect((await complete(creator, id)).error?.message).toMatch(/ninguna entrega aprobada/i)
  })

  it.each(['scheduled', 'published'])('no vale colar una pieza «%s» mientras la solicitud aún está pendiente', async (status) => {
    const id = await collab('requested')
    await ownPost(status, id)
    expect((await creator.client.rpc('accept_collaboration_request', { p_collaboration_id: id, p_agreed_budget_cents: 10000 })).error).toBeNull()
    expect((await complete(creator, id)).error?.message).toMatch(/ninguna entrega aprobada/i)
  })

  it('con una entrega aprobada, el creador sí completa', async () => {
    const id = await collab()
    expect((await approve(await submitted(id, { caption: 'Texto listo' }))).error).toBeNull()
    expect((await complete(creator, id)).error).toBeNull()
    expect(await statusOf('collaborations', id)).toBe('completed')
  })

  it('la marca puede cerrar aunque no haya entregas', async () => {
    const id = await collab()
    expect((await complete(partner, id)).error).toBeNull()
  })

  it('una publicación vacía no se aprueba, pero sí se le pueden pedir cambios', async () => {
    const post = await submitted(await collab(), { caption: '   ' })
    expect((await approve(post)).error?.message).toMatch(/está vacía/i)
    expect(await statusOf('posts', post)).toBe('ready_for_review')
    expect((await partner.client.rpc('request_post_changes', { target_post_id: post, p_comment: 'Falta el vídeo' })).error).toBeNull()
  })

  it.each([{ caption: 'Solo texto' }, { draft_url: 'https://example.com/borrador' }, { media_url: 'https://example.com/foto.jpg' }])('basta con una de las tres cosas: %o', async (content) => {
    expect((await approve(await submitted(await collab(), content as Record<string, string>))).error).toBeNull()
  })
})
