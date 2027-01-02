-- Synthetic-only initialization for the disposable Compose database.
ALTER ROLE authenticator PASSWORD 'postgres';
ALTER ROLE supabase_auth_admin PASSWORD 'postgres';
