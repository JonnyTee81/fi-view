import { afterAll, beforeAll, afterEach, describe, expect, it } from 'vitest';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { expectNoUnexpectedMutation, expectRlsDeniedOrFiltered } from './authorizationAssertions';

const url = process.env.SUPABASE_URL;
const anonKey = process.env.ANON_KEY;
const serviceRoleKey = process.env.SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceRoleKey) throw new Error('Integration credentials must come from the project-scoped Compose harness');
const integrationUrl = url;
const integrationAnonKey = anonKey;
const integrationServiceRoleKey = serviceRoleKey;

type Table = 'user_settings' | 'cached_transactions' | 'cached_categories';
type Operation = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
type Principal = 'owner' | 'different-user' | 'anonymous';
type Fixture = { table: Table; filterColumn: string; filterValue: string; insertPayload: Record<string, unknown>; updatePayload: Record<string, unknown> };

const tables: Table[] = ['user_settings', 'cached_transactions', 'cached_categories'];
const operations: Operation[] = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];
const principals: Principal[] = ['owner', 'different-user', 'anonymous'];
const matrix = tables.flatMap((table) => operations.flatMap((operation) => principals.map((principal) => ({ table, operation, principal }))));

const password = 'Local-only-test-password-123!';
let admin: SupabaseClient;
let first: SupabaseClient;
let second: SupabaseClient;
let firstUserId = '';
let secondUserId = '';

async function createTestClient(label: string) {
  const email = `vizflow-${label}-${Date.now()}@example.test`;
  let created;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (created && !created.error) break;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!created) throw new Error('Synthetic user creation did not return a response');
  if (created.error || !created.data.user) throw created.error ?? new Error('Missing synthetic user');
  const client = createClient(integrationUrl, integrationAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const signedIn = await client.auth.signInWithPassword({ email, password });
  if (signedIn.error) throw signedIn.error;
  return { client, userId: created.data.user.id };
}

function fixture(table: Table, suffix: string): Fixture {
  if (table === 'user_settings') {
    return { table, filterColumn: 'user_id', filterValue: firstUserId, insertPayload: { user_id: firstUserId, google_sheet_name: `Synthetic sheet ${suffix}` }, updatePayload: { google_sheet_name: `Updated sheet ${suffix}` } };
  }
  if (table === 'cached_transactions') {
    const description = `Synthetic transaction ${suffix}`;
    return { table, filterColumn: 'description', filterValue: description, insertPayload: { user_id: firstUserId, date: '2027-01-01', description, amount: 0, account: 'Synthetic checking' }, updatePayload: { amount: 17 } };
  }
  const category = `Synthetic category ${suffix}`;
  return { table, filterColumn: 'category', filterValue: category, insertPayload: { user_id: firstUserId, category, group_name: 'Synthetic living', type: 'Expense' }, updatePayload: { group_name: `Updated group ${suffix}` } };
}

function clientFor(principal: Principal) {
  if (principal === 'owner') return first;
  if (principal === 'different-user') return second;
  return createClient(integrationUrl, integrationAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function cleanupFixtures() {
  for (const table of tables) await admin.from(table).delete().eq('user_id', firstUserId);
}

async function prepareFixture(testFixture: Fixture, operation: Operation) {
  await cleanupFixtures();
  if (operation !== 'INSERT') {
    const seeded = await first.from(testFixture.table).insert(testFixture.insertPayload).select().single();
    expect(seeded.error).toBeNull();
  }
}

async function observe(testFixture: Fixture) {
  const result = await admin.from(testFixture.table).select('*').eq(testFixture.filterColumn, testFixture.filterValue);
  expect(result.error).toBeNull();
  return result.data ?? [];
}

beforeAll(async () => {
  admin = createClient(integrationUrl, integrationServiceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const one = await createTestClient('one');
  const two = await createTestClient('two');
  first = one.client;
  second = two.client;
  firstUserId = one.userId;
  secondUserId = two.userId;
  expect((await first.auth.getUser()).data.user?.id).toBe(firstUserId);
  expect((await second.auth.getUser()).data.user?.id).toBe(secondUserId);
});

afterEach(async () => cleanupFixtures());
afterAll(async () => {
  if (firstUserId) await admin.auth.admin.deleteUser(firstUserId);
  if (secondUserId) await admin.auth.admin.deleteUser(secondUserId);
});

describe('local Supabase Auth, PostgREST and RLS authorization matrix', () => {
  it.each(matrix)('$table $operation for $principal', async ({ table, operation, principal }) => {
    const testFixture = fixture(table, `${table}-${operation}-${principal}`);
    await prepareFixture(testFixture, operation);
    const client = clientFor(principal);
    const targetPayload = { ...testFixture.insertPayload, user_id: firstUserId };
    if (operation === 'SELECT') {
      const response = await client.from(table).select('*').eq(testFixture.filterColumn, testFixture.filterValue);
      expect(response.error).toBeNull();
      expect(response.data).toHaveLength(principal === 'owner' ? 1 : 0);
      expect(await observe(testFixture)).toHaveLength(1);
      return;
    }

    if (operation === 'INSERT') {
      const response = await client.from(table).insert(targetPayload).select();
      if (principal === 'owner') {
        expect(response.error).toBeNull();
        expect(response.data).toHaveLength(1);
        expect(await observe(testFixture)).toHaveLength(1);
      } else {
        expectRlsDeniedOrFiltered(response);
        expect(await observe(testFixture)).toHaveLength(0);
      }
      return;
    }

    if (operation === 'UPDATE') {
      const response = await client.from(table).update(testFixture.updatePayload).eq(testFixture.filterColumn, testFixture.filterValue).select();
      const allowed = principal === 'owner' && table === 'user_settings';
      if (allowed) {
        expect(response.error).toBeNull();
        expect(response.data).toHaveLength(1);
        const observed = await observe(testFixture);
        expect(observed[0]?.google_sheet_name).toBe(testFixture.updatePayload.google_sheet_name);
      } else {
        expectRlsDeniedOrFiltered(response);
        const observed = await observe(testFixture);
        expect(observed).toHaveLength(1);
        const updatedField = table === 'user_settings' ? 'google_sheet_name' : table === 'cached_transactions' ? 'amount' : 'group_name';
        expectNoUnexpectedMutation(observed[0]?.[updatedField], testFixture.insertPayload[updatedField] ?? observed[0]?.[updatedField]);
      }
      return;
    }

    const response = await client.from(table).delete().eq(testFixture.filterColumn, testFixture.filterValue).select();
    const allowed = principal === 'owner' && table !== 'user_settings';
    if (allowed) {
      expect(response.error).toBeNull();
      expect(response.data).toHaveLength(1);
      expect(await observe(testFixture)).toHaveLength(0);
    } else {
      expectRlsDeniedOrFiltered(response);
      expect(await observe(testFixture)).toHaveLength(1);
    }
  });
});
