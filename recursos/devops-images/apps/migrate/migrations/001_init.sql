-- 001 · Esquema inicial: la versión "antigua" de la aplicación.
-- La columna del teléfono se llama todavía `telefono`.
create table if not exists users (
    id            bigserial primary key,
    email         varchar(160) not null unique,
    password_hash text        not null,
    telefono      varchar(32),
    created_at    timestamptz not null default now()
);
