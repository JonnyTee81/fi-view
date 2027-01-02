INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'committed-control@example.test', crypt('test-password', gen_salt('bf')), now())
ON CONFLICT (id) DO NOTHING;

BEGIN;
SELECT no_plan();
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', false);

INSERT INTO user_settings (user_id, google_sheet_name, last_sync_time)
VALUES ('00000000-0000-0000-0000-000000000001', 'Committed sheet', '2027-03-01 00:00:00+00');
INSERT INTO cached_transactions (id, user_id, date, description, amount, account)
VALUES ('00000000-0000-0000-0000-000000000096', '00000000-0000-0000-0000-000000000001', '2027-01-05', 'Committed insert', -55, 'Synthetic checking');
INSERT INTO cached_categories (user_id, category, group_name, type)
VALUES ('00000000-0000-0000-0000-000000000001', 'Committed category', 'Committed living', 'Expense');
UPDATE user_settings
SET last_sync_time = '2027-03-01 00:00:00+00'
WHERE user_id = '00000000-0000-0000-0000-000000000001';

SELECT is((SELECT count(*)::integer FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), 1, 'authenticated control inserted settings');
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000096'), 1, 'authenticated control inserted transaction');
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE user_id = '00000000-0000-0000-0000-000000000001' AND category = 'Committed category'), 1, 'authenticated control inserted category');
SELECT * FROM finish(true);
COMMIT;
