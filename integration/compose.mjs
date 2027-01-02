import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHmac } from 'node:crypto';
export const integrationDir = fileURLToPath(new URL('.', import.meta.url)).replace(/\/$/, '');
export const runtimeDir = `${integrationDir}/.runtime`;
export const statePath = `${runtimeDir}/ownership.json`;
export const projectId = 'vizflow-issue10';
export const composeFile = `${integrationDir}/docker-compose.yml`;
export const jwtSecret = 'vizflow-issue10-local-only-synthetic-jwt-secret';
const b64 = (value) => Buffer.from(value).toString('base64url');
const jwt = (role) => { const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' })); const body = b64(JSON.stringify({ role, iss: 'supabase', iat: 1704067200, exp: 4102444800 })); const input = `${header}.${body}`; return `${input}.${createHmac('sha256', jwtSecret).update(input).digest('base64url')}`; };
export const anonKey = jwt('anon');
export const serviceRoleKey = jwt('service_role');
export function composeEnvironment() { return { ...process.env, COMPOSE_PROJECT_NAME: projectId, VIZFLOW_JWT_SECRET: jwtSecret, VIZFLOW_ANON_KEY: anonKey, VIZFLOW_SERVICE_KEY: serviceRoleKey }; }
export function composeArgs() { return ['-p', projectId, '-f', composeFile, '--env-file', '/dev/null']; }
export async function verifyResolvedCompose() {
  const config = JSON.parse(execFileSync('docker', ['compose', ...composeArgs(), 'config', '--format', 'json'], { cwd: integrationDir, env: composeEnvironment(), encoding: 'utf8' }));
  const expected = new Set(['db', 'auth', 'rest', 'kong']);
  if (Object.keys(config.services ?? {}).length !== expected.size || Object.keys(config.services).some((name) => !expected.has(name))) throw new Error('Compose contains unexpected services');
  for (const [name, service] of Object.entries(config.services)) {
    if (service.network_mode || service.external_links || service.env_file) throw new Error(`${name} uses unsupported external configuration`);
    for (const port of service.ports ?? []) if (name !== 'kong' || port.target !== 8000 || String(port.published) !== '55421' || port.host_ip !== '127.0.0.1' || ['0.0.0.0', '::', '::0'].includes(port.host_ip)) throw new Error(`Unexpected published port on ${name}`);
  }
  if (Object.values(config.networks ?? {}).some((network) => network.external) || Object.keys(config.networks ?? {}).some((name) => name !== 'integration')) throw new Error('Unexpected or external Compose network');
  if (Object.values(config.volumes ?? {}).some((volume) => volume.external) || Object.keys(config.volumes ?? {}).some((name) => name !== 'db')) throw new Error('Unexpected or external Compose volume');
  return config;
}
