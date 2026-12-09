-- 004 · CONTRACT: retira la columna antigua.
-- Irreversible y destructiva: solo se ejecuta cuando ya no queda ningún código
-- desplegado que lea `telefono` (y ya no vamos a volver a esa versión).
alter table users drop column if exists telefono;
