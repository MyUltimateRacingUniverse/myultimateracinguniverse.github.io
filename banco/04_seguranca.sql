-- SÓ NO SUPABASE: qualquer visitante pode LER, ninguém de fora pode alterar.
-- (Você, pelo painel do Supabase, continua podendo editar tudo.)
BEGIN;
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY leitura_publica ON %I FOR SELECT USING (true)', t);
  END LOOP;
END $$;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION registrar_resultado FROM PUBLIC, anon, authenticated;
COMMIT;
