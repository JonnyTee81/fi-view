import { execFileSync, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { assertLoopbackBindings, assertOwnedComposeProject } from './resourceSafety.mjs';
import { validatePgTapOutput } from './pgTap.mjs';
import { anonKey, composeArgs, composeEnvironment, integrationDir, projectId, serviceRoleKey, statePath, verifyResolvedCompose } from './compose.mjs';
const repositoryDir = fileURLToPath(new URL('..', import.meta.url));
const compose = (args, options = {}) => { const output = execFileSync('docker', ['compose', ...composeArgs(), ...args], { cwd: integrationDir, env: composeEnvironment(), encoding: 'utf8', ...options }); return typeof output === 'string' ? output.trim() : ''; };
const inspect = (kind, id) => JSON.parse(execFileSync('docker', [kind, 'inspect', id], { encoding: 'utf8' }))[0];
const state = JSON.parse(await readFile(statePath, 'utf8'));
if (state.projectId !== projectId) throw new Error('Integration state belongs to another project');
await verifyResolvedCompose();
const ps = compose(['ps', '--format', 'json']).split('\n').filter(Boolean).map((line) => JSON.parse(line));
if (ps.length !== 4 || ps.some((service) => service.State !== 'running')) throw new Error('All four owned Compose services must be running');
const resources = {
  containers: ps.map((service) => inspect('container', service.Name)),
  network: inspect('network', 'vizflow-issue10-network'),
  volume: inspect('volume', 'vizflow-issue10-db'),
};
assertOwnedComposeProject(resources, state);
for (const resource of resources.containers) assertLoopbackBindings(resource);
const bindings = ps.flatMap((service) => {
  const ports = JSON.parse(execFileSync('docker', ['inspect', service.ID, '--format', '{{json .HostConfig.PortBindings}}'], { encoding: 'utf8' }) || '{}');
  return Object.entries(ports ?? {}).flatMap(([target, entries]) => entries.map((entry) => ({ service: service.Service, target, ...entry })));
});
if (bindings.length !== 1 || bindings[0].service !== 'kong' || bindings[0].target !== '8000/tcp' || bindings[0].HostPort !== '55421' || bindings[0].HostIp !== '127.0.0.1') throw new Error('API gateway is not the sole loopback-published service');
const authHealth = await fetch('http://127.0.0.1:55421/auth/v1/health');
if (!authHealth.ok) throw new Error(`Auth gateway readiness failed: HTTP ${authHealth.status}`);
const restHealth = await fetch('http://127.0.0.1:55421/rest/v1/user_settings?select=user_id&limit=1', { headers: { apikey: anonKey } });
if (restHealth.status !== 200) throw new Error(`PostgREST gateway readiness failed: HTTP ${restHealth.status}`);
function runSql(file, label) {
  const sql = file;
  try {
    const output = compose(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], { input: sql, stdio: ['pipe', 'pipe', 'pipe'] });
    const plan = validatePgTapOutput(output);
    console.log(`${label}: ${plan}`);
  } catch (error) {
    const stderr = String(error.stderr ?? '').trim().split(/\r?\n/).filter((line) => /ERROR:|not ok|Failed test|failed assertion|did not emit/i.test(line)).join(' | ');
    const detail = stderr || (error instanceof Error ? error.message : String(error));
    throw new Error(`${label} failed${detail ? `: ${detail}` : ''}`, { cause: error });
  }
}
const sql = await readFile(`${integrationDir}/supabase/tests/rls_and_constraints.sql`, 'utf8');
runSql(sql, 'pgTAP constraints and rollback');
const committedSql = await readFile(`${integrationDir}/supabase/tests/committed_control.sql`, 'utf8');
const committedVerifySql = await readFile(`${integrationDir}/supabase/tests/committed_control_verify.sql`, 'utf8');
const committedCleanupSql = await readFile(`${integrationDir}/supabase/tests/committed_control_cleanup.sql`, 'utf8');
let committedError;
try {
  runSql(committedSql, 'authenticated committed control');
  runSql(committedVerifySql, 'separate-session committed-state verification');
} catch (error) {
  committedError = error;
} finally {
  try { compose(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'], { input: committedCleanupSql, stdio: ['pipe', 'pipe', 'pipe'] }); } catch (error) { if (!committedError) committedError = new Error('Committed-control cleanup failed', { cause: error }); }
}
if (committedError) throw committedError;
const result = spawnSync(`${repositoryDir}/node_modules/.bin/vitest`, ['run', '--config', `${integrationDir}/vitest.config.mts`], { cwd: repositoryDir, stdio: 'inherit', env: { ...process.env, SUPABASE_URL: 'http://127.0.0.1:55421', ANON_KEY: anonKey, SERVICE_ROLE_KEY: serviceRoleKey } });
process.exitCode = result.status ?? 1;
