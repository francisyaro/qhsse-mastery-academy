-- À exécuter MANUELLEMENT par le propriétaire du projet, dans l'éditeur SQL Supabase,
-- après sa propre inscription. Remplacer l'adresse électronique. Jamais exécuté automatiquement.
insert into public.user_roles (user_id, role_code)
select id, r from auth.users, unnest(array['admin', 'super_admin']) as r
where email = 'VOTRE_EMAIL@exemple.com'
on conflict do nothing;

insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
select id, 'role.bootstrap_super_admin', 'user', id::text, '{"source":"manual_sql"}'::jsonb
from auth.users where email = 'VOTRE_EMAIL@exemple.com';
