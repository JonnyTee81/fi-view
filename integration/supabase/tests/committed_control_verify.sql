SELECT no_plan();
SELECT is((SELECT count(*)::integer FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001' AND google_sheet_name = 'Committed sheet'), 1, 'committed settings row is durable');
SELECT is((SELECT sum(amount) FROM cached_transactions WHERE id = '00000000-0000-0000-0000-000000000096'), -55::numeric, 'committed transaction total is exact');
SELECT is((SELECT group_name FROM cached_categories WHERE user_id = '00000000-0000-0000-0000-000000000001' AND category = 'Committed category'), 'Committed living', 'committed category value is exact');
SELECT is((SELECT last_sync_time FROM user_settings WHERE user_id = '00000000-0000-0000-0000-000000000001'), '2027-03-01 00:00:00+00'::timestamptz, 'committed timestamp is exact');
SELECT * FROM finish(true);
