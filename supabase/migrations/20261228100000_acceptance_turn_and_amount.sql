-- ============================================================================
-- Aceptar una propuesta: solo la otra parte, y solo por el importe vigente
-- ============================================================================
-- Corrige C1, C2 y M3 de docs/audit/12_AUDITORIA_CTO_2026-12-27.md.
--
--   accept_collaboration_request
--     · Turno: acepta quien NO hizo la última propuesta (la última contraoferta
--       o, si no hay, quien inició la solicitud). Antes bastaba con ser parte.
--     · Importe: tiene que ser exactamente el de la última propuesta. Antes valía
--       cualquiera de la negociación y, si el presupuesto era nulo, cualquiera.
--     · Sin importe (null) solo si no hubo contraofertas: así nadie acepta sin
--       saberlo una cifra que acaba de cambiar.
--     · La fila se bloquea mientras se decide.
--   respond_offer
--     · La oferta se bloquea: aceptar y rechazar a la vez ya no deja una oferta
--       «rechazada» con una colaboración creada. El resto no cambia.
--   collaborations.budget_cents
--     · Nulo o mayor que cero (collaboration_offers y offers ya lo exigían).
--   collaboration_offers
--     · El cliente solo inserta las columnas que usa la app. Antes podía elegir
--       `created_at` y fechar su contraoferta para que siempre fuera la última.
--
-- No destructiva: no borra ni modifica filas. No corrige aceptaciones antiguas.
--
-- ANTES DE APLICAR: si esta consulta devuelve filas, la migración se detiene
-- entera sin cambiar nada; hay que decidir qué hacer con ellas:
--   select id, status, budget_cents from public.collaborations where budget_cents <= 0;
--
-- ROLLBACK (manual; vuelve a abrir C1, C2 y M3):
--   begin;
--   alter table public.collaborations drop constraint if exists collaborations_budget_cents_positive;
--   grant insert on public.collaboration_offers to authenticated;
--   -- y volver a ejecutar, tal cual están en sus archivos:
--   --   accept_collaboration_request  → 20261105130000_marketplace_signals.sql
--   --   respond_offer                 → 20261105100000_deliverables_snapshot_and_model.sql
--   commit;
--
-- ESTADO: APLICADA el 2026-12-27 por conexión directa (sin registrar en
-- supabase_migrations), con copia previa y sin presupuestos inválidos.
-- ============================================================================
begin;

alter table public.collaborations
    drop constraint if exists collaborations_budget_cents_positive;
alter table public.collaborations
    add constraint collaborations_budget_cents_positive check (budget_cents is null or budget_cents > 0);

revoke insert on public.collaboration_offers from authenticated;
grant insert (collaboration_id, proposed_by, budget_cents, message) on public.collaboration_offers to authenticated;

create or replace function public.accept_collaboration_request(p_collaboration_id uuid, p_agreed_budget_cents integer default null)
returns public.collaborations
language plpgsql security definer set search_path = public
as $$
declare
    coll public.collaborations;
    last_offer public.collaboration_offers;
    has_offers boolean;
    current_amount integer;
    proposer text;
    my_turn boolean;
begin
    select * into coll from public.collaborations where id = p_collaboration_id for update;
    if coll.id is null or (coll.creator_id is distinct from public.current_creator_id() and coll.partner_id is distinct from public.current_partner_id()) then
        raise exception 'Esta colaboración no existe o no tienes permiso sobre ella.';
    end if;
    if coll.status <> 'requested' then
        raise exception 'Esta colaboración ya no está pendiente.';
    end if;
    if coll.expires_at is not null and coll.expires_at < now() then
        raise exception 'Esta propuesta ha caducado. Pide que te la envíen de nuevo.';
    end if;

    -- Propuesta vigente: la última contraoferta o, si no hay, la solicitud inicial.
    -- Mismo criterio que muestra la interfaz (NegotiationPanel.vue).
    select * into last_offer from public.collaboration_offers
    where collaboration_id = coll.id
    order by created_at desc, id desc
    limit 1;
    has_offers := found;
    current_amount := case when has_offers then last_offer.budget_cents else coll.budget_cents end;
    proposer := case when has_offers then last_offer.proposed_by else coll.initiated_by end;

    if p_agreed_budget_cents is null and has_offers then
        raise exception 'Esta negociación tiene contraofertas: indica el importe que aceptas.';
    end if;
    -- `is distinct from`: con un presupuesto nulo, `=` daría nulo y dejaría pasar cualquier importe.
    if p_agreed_budget_cents is not null and p_agreed_budget_cents is distinct from current_amount then
        raise exception 'Ese importe no coincide con ninguna propuesta real vigente. Recarga la página para ver la última.';
    end if;

    my_turn := case proposer
        when 'creator' then coll.partner_id is not distinct from public.current_partner_id()
        else coll.creator_id is not distinct from public.current_creator_id()
    end;
    if not my_turn then
        raise exception 'La última propuesta es tuya: tiene que aceptarla la otra parte.';
    end if;

    update public.collaborations
    set status = 'accepted', budget_cents = current_amount, updated_at = now()
    where id = coll.id
    returning * into coll;
    return coll;
end;
$$;

CREATE OR REPLACE FUNCTION public.respond_offer(p_offer_id uuid, p_accept boolean)
 RETURNS offers
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
    me uuid := auth.uid();
    off public.offers;
    new_status text := case when p_accept then 'accepted' else 'declined' end;
    price_label text;
    from_creator_id uuid;
    from_partner_id uuid;
    to_creator_id uuid;
    to_partner_id uuid;
    resolved_creator_id uuid;
    resolved_partner_id uuid;
    resolved_initiated_by text;
    partner_profile_id uuid;
    pkg_title text;
    pkg_description text;
    pkg_deliverables text[];
    live_title text;
    live_description text;
    live_deliverables text[];
    new_collab_id uuid;
begin
    -- `for update`: dos respuestas simultáneas se ponen en fila. La segunda vuelve a comprobar el estado
    -- cuando termina la primera y ya no la encuentra pendiente.
    select * into off from public.offers where id = p_offer_id and to_profile_id = me and status = 'pending' for update;
    if off is null then
        raise exception 'Esta oferta no existe o ya no está pendiente.';
    end if;

    update public.offers set status = new_status, responded_at = now() where id = p_offer_id
    returning * into off;

    if p_accept then
        price_label := to_char(off.proposed_price_cents / 100.0, 'FM999999990.00') || ' €';
        insert into public.messages (conversation_id, sender_id, kind, body, offer_id)
        values (off.conversation_id, null, 'system', 'Oferta aceptada. Precio acordado: ' || price_label, off.id);
        update public.conversations set last_message_at = now() where id = off.conversation_id;
        perform public.notify(off.from_profile_id, 'offer_accepted', 'Oferta aceptada', 'Tu oferta de ' || price_label || ' ha sido aceptada.', '/chat/' || off.conversation_id);

        select id into from_creator_id from public.creators where profile_id = off.from_profile_id;
        select id into from_partner_id from public.partners where profile_id = off.from_profile_id;
        select id into to_creator_id from public.creators where profile_id = off.to_profile_id;
        select id into to_partner_id from public.partners where profile_id = off.to_profile_id;

        if from_creator_id is not null and to_partner_id is not null then
            resolved_creator_id := from_creator_id;
            resolved_partner_id := to_partner_id;
            resolved_initiated_by := 'creator';
            partner_profile_id := off.to_profile_id;
        elsif from_partner_id is not null and to_creator_id is not null then
            resolved_creator_id := to_creator_id;
            resolved_partner_id := from_partner_id;
            resolved_initiated_by := 'partner';
            partner_profile_id := off.from_profile_id;
        end if;

        if resolved_creator_id is not null and resolved_partner_id is not null then
            -- Lo contratado es lo que la oferta mostraba (instantánea al crearla).
            pkg_title := off.package_title;
            pkg_description := off.package_description;
            pkg_deliverables := off.package_deliverables;
            if off.package_deliverables is null then
                -- Oferta anterior a la instantánea: lo único que existe es el paquete vivo.
                select p.title, p.description, p.deliverables into live_title, live_description, live_deliverables
                  from public.packages p where p.id = off.package_id;
                pkg_title := coalesce(pkg_title, live_title);
                pkg_description := coalesce(pkg_description, live_description);
                pkg_deliverables := live_deliverables;
            end if;

            insert into public.collaborations (
                creator_id, partner_id, status, brief, budget_cents, initiated_by, offer_id,
                package_title, package_description, package_deliverables
            )
            values (
                resolved_creator_id, resolved_partner_id, 'accepted',
                coalesce('Oferta aceptada por chat: ' || pkg_title, 'Oferta aceptada por chat'),
                off.proposed_price_cents, resolved_initiated_by, off.id,
                pkg_title, pkg_description, pkg_deliverables
            )
            on conflict (offer_id) do nothing
            returning id into new_collab_id;

            -- Un entregable por elemento (texto literal, sin interpretar). Solo si la colaboración se creó ahora.
            if new_collab_id is not null and coalesce(array_length(pkg_deliverables, 1), 0) > 0 then
                insert into public.collaboration_deliverables (collaboration_id, position, title, origin, confirmed_at)
                select new_collab_id, (row_number() over (order by u.ord) - 1)::smallint, btrim(u.t), 'package', now()
                from unnest(pkg_deliverables) with ordinality as u(t, ord)
                where btrim(u.t) <> '';
            end if;

            if new_collab_id is not null and partner_profile_id is not null then
                perform public.notify(
                    partner_profile_id, 'collaboration_requested', 'Colaboración lista para pagar',
                    'La oferta aceptada ya es una colaboración — puedes pagarla desde tus colaboraciones.', '/partner/requests'
                );
            end if;
        end if;
    else
        perform public.notify(off.from_profile_id, 'offer_declined', 'Oferta rechazada', 'Tu oferta ha sido rechazada.', '/chat/' || off.conversation_id);
    end if;

    return off;
end;
$function$;

-- `create or replace` conserva los permisos; se repiten para que el archivo se entienda solo.
revoke all on function public.accept_collaboration_request(uuid, integer) from public, anon;
revoke all on function public.respond_offer(uuid, boolean) from public, anon;
grant execute on function public.accept_collaboration_request(uuid, integer) to authenticated;
grant execute on function public.respond_offer(uuid, boolean) to authenticated;

commit;
