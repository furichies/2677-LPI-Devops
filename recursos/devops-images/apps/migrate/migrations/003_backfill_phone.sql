-- 003 · MIGRATE: rellena la columna nueva a partir de la antigua.
-- Idempotente: se puede relanzar sin efectos. En producción, por lotes.
update users
   set phone = telefono
 where phone is null
   and telefono is not null;
