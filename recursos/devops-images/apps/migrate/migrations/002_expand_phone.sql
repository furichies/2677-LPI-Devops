-- 002 · EXPAND: añade la columna nueva sin tocar la antigua.
-- Compatible con la aplicación vieja (que la ignora) y con la nueva.
alter table users add column if not exists phone varchar(32);
