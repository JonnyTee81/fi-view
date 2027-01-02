import { describe, expect, it } from 'vitest';
import { expectNoUnexpectedMutation, expectRlsDeniedOrFiltered } from './authorizationAssertions';

describe('authorization denial assertions', () => {
  it('rejects authentication, missing-object, transport, internal and unrelated permission errors', () => {
    for (const error of [
      { code: '401', message: 'Invalid JWT' },
      { code: '42P01', message: 'relation does not exist' },
      { code: 'ECONNREFUSED', message: 'transport failed' },
      { code: '500', message: 'internal server error' },
      { code: '42501', message: 'permission denied for table user_settings' },
    ]) expect(() => expectRlsDeniedOrFiltered({ error, data: null })).toThrow();
  });
  it('rejects an unexpected successful mutation', () => {
    expect(() => expectRlsDeniedOrFiltered({ error: null, data: [{ id: 'changed' }] })).toThrow();
    expect(() => expectNoUnexpectedMutation({ amount: 1 }, { amount: 2 })).toThrow();
  });
  it('accepts only an RLS policy error or a successful zero-row result', () => {
    expect(() => expectRlsDeniedOrFiltered({ error: { code: '42501', message: 'new row violates row-level security policy' }, data: null })).not.toThrow();
    expect(() => expectRlsDeniedOrFiltered({ error: null, data: [] })).not.toThrow();
  });
});
