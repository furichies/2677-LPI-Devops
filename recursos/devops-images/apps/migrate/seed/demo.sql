-- Datos de ejemplo para la práctica de migración (no es una migración).
-- Cinco usuarios con `telefono` relleno para poder demostrar el backfill.
-- La contraseña de todos es `secreta` (hash pbkdf2_sha256).
do $$
begin
  if exists (
      select 1 from information_schema.columns
       where table_name = 'users' and column_name = 'telefono'
  ) then
    insert into users (email, password_hash, telefono) values
      ('ana@aula.lpi',    'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600111222'),
      ('bruno@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600333444'),
      ('carla@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600555666'),
      ('diego@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600777888'),
      ('elena@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600999000')
    on conflict (email) do nothing;
  else
    insert into users (email, password_hash, phone) values
      ('ana@aula.lpi',    'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600111222'),
      ('bruno@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600333444'),
      ('carla@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600555666'),
      ('diego@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600777888'),
      ('elena@aula.lpi',  'pbkdf2_sha256$200000$YXVsYTcwMTIwMHNhbHQxMg==$hqm2jbuGGWzjh+Gr+DO+WznCZ9UM6AUgRl5SlZp3dq8=', '600999000')
    on conflict (email) do nothing;
  end if;
end $$;
