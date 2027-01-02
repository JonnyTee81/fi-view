import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { composeArgs, composeEnvironment, composeFile, integrationDir, runtimeDir, statePath, verifyResolvedCompose } from './compose.mjs';
import { assertOwnedComposeNetwork, assertOwnedComposeProject, assertOwnedComposeVolume, networkName, projectId, volumeName } from './resourceSafety.mjs';
const dockerCompose = (args, options = {}) => { const output = execFileSync('docker', ['compose', ...composeArgs(), ...args], { cwd: integrationDir, env: composeEnvironment(), encoding: 'utf8', ...options }); return typeof output === 'string' ? output.trim() : ''; };
const inspect = (kind, id) => JSON.parse(execFileSync('docker', [kind, 'inspect', id], { encoding: 'utf8' }))[0];
export function isConfirmedMissingResource(error, kind) {
  const stderr = String(error.stderr ?? '');
  return error.status === 1 && new RegExp(`(?:No such (?:object|${kind})|\\b${kind} .* not found)`, 'i').test(stderr);
}
export const maybeInspect = (kind, id) => {
  try {
    return JSON.parse(execFileSync('docker', [kind, 'inspect', id], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }))[0];
  } catch (error) {
    if (isConfirmedMissingResource(error, kind)) return null;
    throw error;
  }
};
const composeServices = () => dockerCompose(['ps', '-a', '--format', 'json']).split('\n').filter(Boolean).map((line) => JSON.parse(line));
const composeResources = () => ({ containers: composeServices().map((service) => inspect('container', service.Name)), network: inspect('network', networkName), volume: inspect('volume', volumeName) });
async function loadState() { try { return JSON.parse(await readFile(statePath, 'utf8')); } catch (error) { if (error.code === 'ENOENT') return null; throw error; } }
async function saveState() { await mkdir(runtimeDir, { recursive: true, mode: 0o700 }); const resources = composeResources(); const state = { projectId, composeFile, networkId: resources.network.Id, volumeName: resources.volume.Name, containers: resources.containers.map((resource) => ({ id: resource.Id, name: resource.Name.replace(/^\//, ''), service: resource.Config.Labels['com.docker.compose.service'], image: resource.Config.Image })) }; assertOwnedComposeProject(resources, state); await writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 }); }
function validateState(state, options = {}) { if (!state || state.projectId !== projectId || !Array.isArray(state.containers)) throw new Error('Missing or foreign integration ownership state'); assertOwnedComposeProject(composeResources(), state, options); }
export function buildStartPlan({ state, members, network, volume }) {
  if (!state) {
    if (members.length || network || volume) throw new Error('Refusing to adopt existing Compose resources without ownership state');
    return { requiresUp: true };
  }
  if (state.projectId !== projectId || !Array.isArray(state.containers)) throw new Error('Missing or foreign integration ownership state');
  if (!volume) throw new Error(`Recorded integration volume ${volumeName} is missing; run npm run supabase:integration:remove to remove stale state, then rerun npm run supabase:integration:start`);
  assertOwnedComposeVolume(volume, state.volumeName);
  if (members.length) assertOwnedComposeProject({ containers: members, network, volume }, state);
  else if (network) assertOwnedComposeNetwork(network, state.networkId);
  return { requiresUp: true };
}
export async function start(dependencies = {}) {
  const verify = dependencies.verifyResolvedCompose ?? verifyResolvedCompose;
  const load = dependencies.loadState ?? loadState;
  const services = dependencies.composeServices ?? composeServices;
  const inspectResource = dependencies.maybeInspect ?? maybeInspect;
  const up = dependencies.dockerCompose ?? dockerCompose;
  const save = dependencies.saveState ?? saveState;
  await verify();
  const state = await load();
  const members = services().map((member) => member.Config?.Labels ? member : inspectResource('container', member.Name));
  const network = inspectResource('network', networkName);
  const volume = inspectResource('volume', volumeName);
  const plan = buildStartPlan({ state, members, network, volume });
  if (plan.requiresUp) up(['up', '-d', '--wait']);
  await save();
  console.log(`Started project-scoped Compose stack ${projectId}`);
}
async function reset() { const state = await loadState(); validateState(state); await verifyResolvedCompose(); execFileSync(process.execPath, [`${integrationDir}/scripts/prepare-schema.mjs`], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'inherit' }); dockerCompose(['up', '-d', '--wait']); dockerCompose(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'supabase_admin', '-d', 'postgres', '-c', 'DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO postgres, public; CREATE EXTENSION IF NOT EXISTS pgtap;']); dockerCompose(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'supabase_admin', '-d', 'postgres', '-f', '/schema/00000000000000_vizflow_schema.sql']); dockerCompose(['exec', '-T', 'db', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'supabase_admin', '-d', 'postgres', '-c', 'GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role; GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role; GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;']); await saveState(); console.log('Reset integration database from the tracked schema'); }
export function buildTeardownPlan({ state, members, network, volume, removeVolume }) {
  if (!state && !members.length && !network && !volume) return { noOp: true, removeState: false };
  if (!state && (members.length || network || volume)) throw new Error('Refusing teardown without ownership state');
  if (!members.length && !network && !volume) return { noOp: true, removeState: removeVolume };
  if (members.length) {
    assertOwnedComposeProject({ containers: members, network, volume }, state, { requireVolume: removeVolume });
  } else {
    if (network) assertOwnedComposeNetwork(network, state.networkId);
    if (volume) assertOwnedComposeVolume(volume, state.volumeName);
  }
  return { noOp: false, args: ['down', ...(removeVolume ? ['--volumes'] : [])], removeState: removeVolume };
}
export async function teardown(removeVolume, dependencies = {}) {
  const load = dependencies.loadState ?? loadState;
  const services = dependencies.composeServices ?? composeServices;
  const inspectResource = dependencies.maybeInspect ?? maybeInspect;
  const down = dependencies.dockerCompose ?? dockerCompose;
  const remove = dependencies.removeState ?? (() => rm(statePath, { force: true }));
  const state = await load();
  const members = services().map((member) => member.Config?.Labels ? member : inspectResource('container', member.Name));
  const network = inspectResource('network', networkName);
  const volume = inspectResource('volume', volumeName);
  const plan = buildTeardownPlan({ state, members, network, volume, removeVolume });
  if (!plan.noOp) down(plan.args);
  if (plan.removeState) await remove();
  console.log(plan.noOp ? 'Integration stack already absent' : (removeVolume ? 'Removed owned integration stack and volume' : 'Stopped owned integration stack'));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const action = process.argv[2];
  if (!['start', 'reset', 'stop', 'remove'].includes(action)) throw new Error('Usage: node integration/cli.mjs <start|reset|stop|remove>');
  if (action === 'start') await start(); else if (action === 'reset') await reset(); else await teardown(action === 'remove');
}
