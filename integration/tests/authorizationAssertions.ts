import { expect } from 'vitest';

type ResponseLike = { error: { code?: string; message?: string } | null; data: unknown[] | null };

export function expectRlsDeniedOrFiltered(response: ResponseLike) {
  if (response.error) {
    expect(response.error.code).toBe('42501');
    expect(response.error.message ?? '').toMatch(/row-level security|violates.*policy|policy.*violation/i);
  } else {
    expect(response.data ?? []).toHaveLength(0);
  }
}

export function expectNoUnexpectedMutation(before: unknown, after: unknown) {
  expect(after).toEqual(before);
}
