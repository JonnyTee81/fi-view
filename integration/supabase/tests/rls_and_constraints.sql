BEGIN;

SELECT no_plan();

-- Synthetic identities are local to this test transaction and never leave the database.
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'pgtap-one@example.test', crypt('test-password', gen_salt('bf')), now()),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'pgtap-two@example.test', crypt('test-password', gen_salt('bf')), now())
ON CONFLICT (id) DO NOTHING;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', false);

INSERT INTO user_settings (user_id, google_sheet_name) VALUES ('00000000-0000-0000-0000-000000000001', 'Synthetic sheet');
SELECT is((SELECT count(*)::integer FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), 1, 'owner can insert settings');
UPDATE user_settings SET google_sheet_name = 'Updated synthetic sheet' WHERE user_id = '00000000-0000-0000-0000-000000000001';
SELECT is((SELECT google_sheet_name FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), 'Updated synthetic sheet', 'owner can update settings');
SELECT is((SELECT count(*)::integer FROM user_settings), 1, 'owner can select own settings');

INSERT INTO cached_categories (user_id, category, group_name, type)
VALUES ('00000000-0000-0000-0000-000000000001', 'Synthetic groceries', 'Synthetic living', 'Expense');
SELECT throws_ok(
  $$INSERT INTO cached_categories (user_id, category, group_name, type) VALUES ('00000000-0000-0000-0000-000000000001', 'Synthetic groceries', 'Synthetic living', 'Expense')$$,
  '23505', NULL, 'duplicate category is rejected per user');
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}', false);
INSERT INTO cached_categories (user_id, category, group_name, type)
VALUES ('00000000-0000-0000-0000-000000000002', 'Synthetic groceries', 'Synthetic living', 'Expense');
RESET ROLE;
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE category = 'Synthetic groceries'), 2, 'category names may repeat across users');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', false);

INSERT INTO cached_transactions (user_id, date, description, category, amount, account)
VALUES ('00000000-0000-0000-0000-000000000001', '2027-01-01', 'Zero-dollar synthetic record', 'Synthetic groceries', 0, 'Synthetic checking');
SELECT is((SELECT amount FROM cached_transactions WHERE description = 'Zero-dollar synthetic record'), 0::numeric, 'zero-dollar transaction persists');
SELECT throws_ok(
  $$INSERT INTO cached_transactions (user_id, date, amount) VALUES ('00000000-0000-0000-0000-000000000001', NULL, 1)$$,
  '23502', NULL, 'required transaction date constraint is enforced');

-- A failure in a nested statement rolls back the failed statement but preserves the prior record.
INSERT INTO cached_transactions (id, user_id, date, description, amount)
VALUES ('00000000-0000-0000-0000-000000000099', '00000000-0000-0000-0000-000000000001', '2027-01-02', 'Rollback survivor', -10);
DO $$
BEGIN
  BEGIN
    INSERT INTO cached_transactions (id, user_id, date, amount)
    VALUES ('00000000-0000-0000-0000-000000000099', '00000000-0000-0000-0000-000000000001', '2027-01-03', -20);
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
END;
$$;
SELECT is((SELECT amount FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000099'), -10::numeric, 'injected transactional failure preserves prior record');

-- Genuine multi-table transaction rollback and a committed positive control.
UPDATE user_settings SET last_sync_time = '2027-01-01 00:00:00+00' WHERE user_id = '00000000-0000-0000-0000-000000000001';
INSERT INTO cached_transactions (id, user_id, date, description, amount, account)
VALUES ('00000000-0000-0000-0000-000000000098', '00000000-0000-0000-0000-000000000001', '2027-01-03', 'Rollback baseline', -40, 'Synthetic checking');
SAVEPOINT genuine_rollback;
INSERT INTO cached_transactions (id, user_id, date, description, amount, account)
VALUES ('00000000-0000-0000-0000-000000000097', '00000000-0000-0000-0000-000000000001', '2027-01-04', 'Rolled back insert', -5, 'Synthetic checking');
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000097'), 1, 'transaction insert occurred before failure');
DELETE FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000097';
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000097'), 0, 'transaction delete occurred before failure');
INSERT INTO cached_categories (user_id, category, group_name, type)
VALUES ('00000000-0000-0000-0000-000000000001', 'Rollback category', 'Rollback group', 'Expense');
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE category = 'Rollback category'), 1, 'category insert occurred before failure');
DELETE FROM cached_categories WHERE user_id = '00000000-0000-0000-0000-000000000001' AND category = 'Rollback category';
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE category = 'Rollback category'), 0, 'category delete occurred before failure');
UPDATE user_settings SET last_sync_time = '2027-02-01 00:00:00+00' WHERE user_id = '00000000-0000-0000-0000-000000000001';
SELECT is((SELECT last_sync_time FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), '2027-02-01 00:00:00+00'::timestamptz, 'settings timestamp update occurred before failure');
SELECT throws_ok($$SELECT 1 / 0$$, '22012', NULL, 'deterministic failure occurs after multi-table mutations');
ROLLBACK TO SAVEPOINT genuine_rollback;
RESET ROLE;
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE user_id = '00000000-0000-0000-0000-000000000001' AND id IN ('00000000-0000-0000-0000-000000000097', '00000000-0000-0000-0000-000000000098')), 1, 'rollback restores transaction identities and count');
SELECT is((SELECT sum(amount) FROM cached_transactions WHERE user_id = '00000000-0000-0000-0000-000000000001' AND id = '00000000-0000-0000-0000-000000000098'), -40::numeric, 'rollback restores transaction monetary total');
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE category = 'Rollback category'), 0, 'rollback restores category absence');
SELECT is((SELECT last_sync_time FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), '2027-01-01 00:00:00+00'::timestamptz, 'rollback restores successful timestamp');
SAVEPOINT committed_control;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', false);
INSERT INTO cached_transactions (id, user_id, date, description, amount, account)
VALUES ('00000000-0000-0000-0000-000000000096', '00000000-0000-0000-0000-000000000001', '2027-01-05', 'Committed insert', -55, 'Synthetic checking');
INSERT INTO cached_categories (user_id, category, group_name, type) VALUES ('00000000-0000-0000-0000-000000000001', 'Committed category', 'Committed living', 'Expense');
UPDATE user_settings SET last_sync_time = '2027-03-01 00:00:00+00' WHERE user_id = '00000000-0000-0000-0000-000000000001';
RELEASE SAVEPOINT committed_control;
RESET ROLE;
SELECT is((SELECT sum(amount) FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000096'), -55::numeric, 'positive committed control inserts transaction');
SELECT is((SELECT group_name FROM cached_categories WHERE user_id = '00000000-0000-0000-0000-000000000001' AND category = 'Committed category'), 'Committed living', 'positive committed control inserts category');
SELECT is((SELECT last_sync_time FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), '2027-03-01 00:00:00+00'::timestamptz, 'positive committed control changes timestamp');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}', false);
SELECT is((SELECT count(*)::integer FROM user_settings), 0, 'second user cannot select first user settings');
SELECT is((SELECT count(*)::integer FROM cached_transactions), 0, 'second user cannot select first user transactions');
SELECT is((SELECT count(*)::integer FROM cached_categories WHERE category = 'Synthetic groceries'), 1, 'second user sees only own category');
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE description = 'Rollback survivor'), 0, 'second user cannot retrieve protected record');
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000099'), 0, 'second user cannot delete protected record');
UPDATE cached_transactions SET amount = 999 WHERE id = '00000000-0000-0000-0000-000000000099';
UPDATE cached_categories SET group_name = 'Tampered' WHERE category = 'Synthetic groceries';
SELECT is((SELECT count(*)::integer FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000099'), 0, 'unsupported transaction update changes no visible rows');

SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', false);
SELECT is((SELECT count(*)::integer FROM user_settings), 0, 'anonymous client cannot read settings');
SELECT is((SELECT count(*)::integer FROM cached_transactions), 0, 'anonymous client cannot read transactions');
SELECT is((SELECT count(*)::integer FROM cached_categories), 0, 'anonymous client cannot read categories');

SELECT * FROM finish(true);
ROLLBACK;
