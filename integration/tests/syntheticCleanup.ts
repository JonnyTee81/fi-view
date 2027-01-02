type ErrorResponse = { error?: { message?: string } | null } | null | undefined;
type AdminClient = { auth: { admin: { deleteUser: (userId: string) => Promise<ErrorResponse> } } };
type FixtureClient = { from: (table: string) => { delete: () => { eq: (column: string, value: string) => PromiseLike<ErrorResponse> } } };

function asCleanupError(scope: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return new Error(`${scope}: ${message}`);
}

export function registerSyntheticUser(registry: Set<string>, userId: string) {
  registry.add(userId);
}

export async function cleanupSyntheticUsers(admin: AdminClient, registry: Set<string>) {
  const errors: Error[] = [];
  for (const userId of [...registry]) {
    try {
      const response = await admin.auth.admin.deleteUser(userId);
      if (response?.error) {
        errors.push(asCleanupError(`Failed to delete synthetic user ${userId}`, response.error));
      } else {
        registry.delete(userId);
      }
    } catch (error) {
      errors.push(asCleanupError(`Failed to delete synthetic user ${userId}`, error));
    }
  }
  return errors;
}

export async function cleanupOwnedFixtures(client: FixtureClient, userId: string, tables: readonly string[]) {
  if (!userId) return [];
  const errors: Error[] = [];
  for (const table of tables) {
    try {
      const response = await client.from(table).delete().eq('user_id', userId);
      if (response?.error) errors.push(asCleanupError(`Failed to clean synthetic fixtures from ${table}`, response.error));
    } catch (error) {
      errors.push(asCleanupError(`Failed to clean synthetic fixtures from ${table}`, error));
    }
  }
  return errors;
}

export async function cleanupOwnedResources({ admin, fixtureClient, userId, tables, users }: { admin: AdminClient; fixtureClient: FixtureClient; userId: string; tables: readonly string[]; users: Set<string> }) {
  const errors: Error[] = [];
  try {
    errors.push(...await cleanupOwnedFixtures(fixtureClient, userId, tables));
  } catch (error) {
    errors.push(asCleanupError('Synthetic fixture cleanup failed', error));
  }
  try {
    errors.push(...await cleanupSyntheticUsers(admin, users));
  } catch (error) {
    errors.push(asCleanupError('Synthetic user cleanup failed', error));
  }
  return errors;
}

export function combineTestAndCleanupFailure(original: unknown, cleanupErrors: readonly Error[]) {
  if (!cleanupErrors.length) return original;
  const originalError = original instanceof Error ? original : new Error(String(original));
  return new AggregateError([originalError, ...cleanupErrors], 'Integration test failure and cleanup failure');
}
