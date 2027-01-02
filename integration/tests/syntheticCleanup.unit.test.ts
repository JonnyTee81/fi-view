import { describe, expect, it } from 'vitest';
import { cleanupOwnedFixtures, cleanupSyntheticUsers, combineTestAndCleanupFailure, registerSyntheticUser } from './syntheticCleanup';

describe('synthetic integration cleanup', () => {
  it('registers a created user before later setup work and attempts every user cleanup', async () => {
    const users = new Set<string>();
    registerSyntheticUser(users, 'first');
    registerSyntheticUser(users, 'second');
    const deleted: string[] = [];
    const errors = await cleanupSyntheticUsers({ auth: { admin: { deleteUser: async (userId) => { deleted.push(userId); return userId === 'first' ? { error: { message: 'controlled failure' } } : { error: null }; } } } }, users);
    expect(deleted).toEqual(['first', 'second']);
    expect(users).toEqual(new Set(['first']));
    expect(errors).toHaveLength(1);
  });

  it('attempts every fixture table even when one delete fails', async () => {
    const deleted: string[] = [];
    const errors = await cleanupOwnedFixtures({ from: (table) => ({ delete: () => ({ eq: async () => { deleted.push(table); return table === 'cached_transactions' ? { error: { message: 'controlled failure' } } : { error: null }; } }) }) }, 'owner', ['user_settings', 'cached_transactions', 'cached_categories']);
    expect(deleted).toEqual(['user_settings', 'cached_transactions', 'cached_categories']);
    expect(errors).toHaveLength(1);
  });

  it('preserves the original test failure when cleanup also fails', () => {
    const original = new Error('authorization assertion failed');
    const combined = combineTestAndCleanupFailure(original, [new Error('fixture cleanup failed')]);
    expect(combined).toBeInstanceOf(AggregateError);
    expect((combined as AggregateError).errors).toHaveLength(2);
    expect((combined as AggregateError).errors[0]).toBe(original);
  });
});
