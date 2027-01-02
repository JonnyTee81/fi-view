export function validateMigrationManifest(entries, manifest) {
  const unknown = entries.filter((name) => !manifest.migrations.includes(name));
  const missing = manifest.migrations.filter((name) => !entries.includes(name));
  if (unknown.length) throw new Error(`Unknown or unmapped migration filename: ${unknown.join(', ')}`);
  if (missing.length) throw new Error(`Missing expected migration: ${missing.join(', ')}`);
  return manifest.migrations;
}
