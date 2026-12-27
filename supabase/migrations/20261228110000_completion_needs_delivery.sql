-- ============================================================================
-- Completar y aprobar, solo si hay algo entregado
-- ============================================================================
--   mark_collaboration_completed
--     · En modo libre (sin entregables confirmados), el creador ya no puede
--       completar una colaboración sin ninguna publicación aprobada por la marca.
--       La marca sigue pudiendo cerrarla cuando quiera. Con entregables
--       confirmados no cambia nada: ya se exigía resolverlos todos.
--   approve_post
--     · Una publicación sin imagen, sin enlace al borrador y sin texto no se
--       puede aprobar. La marca puede pedir cambios.
--
-- La pantalla ya avisa de los dos casos; esto lo garantiza también para quien
-- llame a la base de datos directamente.
--
-- CAMBIA UNA REGLA DEL PRODUCTO: hasta ahora, en modo libre cualquiera de las
-- dos partes completaba sin entregas.
--
-- No destructiva: solo sustituye dos funciones, con la misma firma y permisos.
-- No revisa colaboraciones ya completadas ni publicaciones ya aprobadas.
--
-- ROLLBACK (manual): volver a ejecutar, tal cual están en sus archivos:
--     mark_collaboration_completed  → 20261105120000_deliverable_rpcs_and_close_rule.sql
--     approve_post                  → 20261105110000_post_versions_and_approval_guard.sql
--
-- ESTADO: PENDIENTE DE APLICAR. Probada solo en un Supabase local.
-- ============================================================================
begin;

CREATE OR REPLACE FUNCTION public.mark_collaboration_completed(p_collaboration_id uuid)
 RETURNS collaborations
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
    coll public.collaborations;
    pending int;
begin
    -- Se bloquea la colaboración: una asignación o decisión simultánea espera a que termine el cierre.
    select * into coll from public.collaborations where id = p_collaboration_id for update;
    if coll is null or (coll.creator_id is distinct from public.current_creator_id() and coll.partner_id is distinct from public.current_partner_id()) then
        raise exception 'Esta colaboración no existe o no tienes permiso sobre ella.';
    end if;
    if coll.status not in ('accepted', 'in_progress') then
        raise exception 'Solo se puede completar una colaboración aceptada o en curso.';
    end if;

    select count(*) into pending
    from public.collaboration_deliverable_status s
    where s.collaboration_id = coll.id and s.enforceable and not s.resolved;
    if pending > 0 then
        raise exception 'Faltan % entregable(s) por resolver. Tienen que estar aprobados o resueltos por la marca (aceptados sin aprobación o renunciados, indicando el motivo) antes de completar la colaboración.', pending;
    end if;

    -- Quien entrega no puede dar por hecho un trabajo que la marca no ha visto. La marca sí puede cerrar antes.
    if coll.creator_id is not distinct from public.current_creator_id()
       and coll.partner_id is distinct from public.current_partner_id()
       and not exists (select 1 from public.collaboration_deliverable_status s where s.collaboration_id = coll.id and s.enforceable)
       -- El estado no basta: una publicación personal ya publicada, o creada antes de aceptar, llega aquí sin que la marca
       -- la haya visto. Tiene que constar la aprobación de esta marca, dada durante esta colaboración.
       and not exists (
           select 1
           from public.posts p
           join public.post_revision_notes n on n.post_id = p.id and n.kind = 'approved' and n.created_at >= coll.created_at
           join public.partners pa on pa.id = coll.partner_id and pa.profile_id = n.author_profile_id
           where p.collaboration_id = coll.id and p.status in ('scheduled', 'published')
       ) then
        raise exception 'Todavía no hay ninguna entrega aprobada. Envía una publicación a revisión, o pide a la marca que cierre la colaboración.';
    end if;

    update public.collaborations set status = 'completed', updated_at = now()
    where id = p_collaboration_id and status in ('accepted', 'in_progress')
    returning * into coll;
    if not found then
        raise exception 'Solo se puede completar una colaboración aceptada o en curso.';
    end if;
    return coll;
end;
$function$;

CREATE OR REPLACE FUNCTION public.approve_post(target_post_id uuid, p_comment text DEFAULT NULL::text, p_content_version integer DEFAULT NULL::integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
    p public.posts;
    c public.collaborations;
    creator_profile_id uuid;
begin
    -- Primero el bloqueo: una edición simultánea espera a que termine esta aprobación
    -- (y la invalida), o ya habrá subido la versión antes de que se compare.
    select * into p from public.posts where id = target_post_id for update;
    select * into c from public.collaborations where id = p.collaboration_id;
    if p.id is null or c.id is null or c.partner_id is distinct from public.current_partner_id() then
        raise exception 'No tienes una colaboración activa sobre este post';
    end if;
    if p.status <> 'ready_for_review' then
        raise exception 'Esta publicación ya no está pendiente de revisión.';
    end if;
    if p_content_version is not null and p_content_version <> p.content_version then
        raise exception 'La publicación ha cambiado mientras la revisabas. Ábrela de nuevo para revisar la última versión.';
    end if;

    if coalesce(btrim(p.media_url), '') = '' and coalesce(btrim(p.draft_url), '') = '' and coalesce(btrim(p.caption), '') = '' then
        raise exception 'Esta publicación está vacía: no hay imagen, enlace al borrador ni texto que aprobar. Pide cambios para que lo añadan.';
    end if;

    -- La nota (con su versión) antes que el estado: la guarda exige aprobación vigente.
    insert into public.post_revision_notes (post_id, author_profile_id, kind, comment, content_version)
    values (target_post_id, auth.uid(), 'approved', nullif(trim(coalesce(p_comment, '')), ''), p.content_version);

    update public.posts set status = 'scheduled' where id = target_post_id;

    select profile_id into creator_profile_id from public.creators where id = p.creator_id;
    if creator_profile_id is not null then
        perform public.notify(creator_profile_id, 'post_approved', 'Publicación aprobada', p_comment, '/creator/post/' || target_post_id);
    end if;
end;
$function$;

commit;
