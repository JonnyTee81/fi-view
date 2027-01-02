import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateMigrationManifest } from './migrationManifest.mjs';

const integrationDir = fileURLToPath(new URL('..', import.meta.url));
const repositoryDir = fileURLToPath(new URL('../..', import.meta.url));
const outputPath = join(integrationDir, 'supabase/migrations/00000000000000_vizflow_schema.sql');
const schema = await readFile(join(repositoryDir, 'supabase/schema.sql'), 'utf8');
const migrationDir = join(repositoryDir, 'supabase/migrations');
const manifest = JSON.parse(await readFile(join(integrationDir, 'schema-manifest.json'), 'utf8'));
const entries = (await readdir(migrationDir)).filter((name) => name.endsWith('.sql')).sort();
const migrationNames = validateMigrationManifest(entries, manifest);
const migrations = await Promise.all(migrationNames.map(async (name) => ({ name, sql: await readFile(join(migrationDir, name), 'utf8') })));

const generated = [
  '-- GENERATED FILE. Do not edit; run `npm run supabase:integration:reset`.',
  '-- Source: supabase/schema.sql followed by all applicable tracked migrations.',
  schema.trim(),
  ...migrations.map(({ name, sql }) => `\n-- Tracked migration: ${name}\n${sql.trim()}`),
].join('\n\n') + '\n';

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = await readFile(outputPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (current !== generated) {
    console.error('Integration schema is stale. Run `npm run supabase:integration:reset` to regenerate it.');
    process.exitCode = 1;
  }
} else {
  await writeFile(outputPath, generated);
  console.log(`Generated ${outputPath}`);
}
