import assert from 'node:assert/strict';
import { access, readFile, rm } from 'node:fs/promises';

export const ownerLabel = 'com.vizflow.integration.owner';
export const ownerValue = 'issue-10';
export const projectId = 'vizflow-issue10';
export const networkName = 'vizflow-issue10-network';
export const volumeName = 'vizflow-issue10-db';
export const serviceImages = { db: 'public.ecr.aws/supabase/postgres:17.12.0.012', auth: 'public.ecr.aws/supabase/gotrue:v2.200.0', rest: 'public.ecr.aws/supabase/postgrest:v16.8', kong: 'public.ecr.aws/supabase/kong:2.8.1' };
const labels = (resource) => resource.Config?.Labels ?? resource.Labels ?? resource.labels ?? {};
const name = (resource) => (resource.Name ?? resource.name ?? '').replace(/^\//, '');
const id = (resource) => resource.Id ?? resource.id;
export const expectedContainer = (service, identity) => ({ name: identity?.name ?? `${projectId}-${service}-1`, id: identity?.id, service, image: serviceImages[service] });
export function assertOwnedComposeContainer(resource, expected) { assert(resource, `Missing container ${expected.name}`); assert.equal(name(resource), expected.name, 'container name mismatch'); if (expected.id) assert.equal(id(resource), expected.id, 'container identity mismatch'); const resourceLabels = labels(resource); assert.equal(resourceLabels['com.docker.compose.project'], projectId, 'Compose project mismatch'); assert.equal(resourceLabels[ownerLabel], ownerValue, 'missing integration ownership label'); assert.equal(resourceLabels['com.docker.compose.service'], expected.service, 'Compose service mismatch'); assert.equal(resource.Config?.Image ?? resource.Image, expected.image, 'container image mismatch'); return true; }
export function assertOwnedComposeNetwork(resource, expectedId) { assert(resource, `Missing network ${networkName}`); assert.equal(name(resource), networkName, 'network name mismatch'); if (expectedId) assert.equal(id(resource), expectedId, 'network identity mismatch'); const resourceLabels = labels(resource); assert.equal(resourceLabels['com.docker.compose.project'], projectId, 'network Compose project mismatch'); assert.equal(resourceLabels[ownerLabel], ownerValue, 'network ownership mismatch'); assert.equal(resourceLabels['com.docker.compose.network'], 'integration', 'network identity mismatch'); return true; }
export function assertOwnedComposeVolume(resource, expectedId) { assert(resource, `Missing volume ${volumeName}`); assert.equal(name(resource), volumeName, 'volume name mismatch'); if (expectedId) assert.equal(name(resource), expectedId, 'volume identity mismatch'); const resourceLabels = labels(resource); assert.equal(resourceLabels['com.docker.compose.project'], projectId, 'volume Compose project mismatch'); assert.equal(resourceLabels[ownerLabel], ownerValue, 'volume ownership mismatch'); return true; }
export function assertOwnedComposeProject(resources, state, { requireVolume = true } = {}) {
  const containers = resources.containers ?? [];
  const expectedServices = Object.keys(serviceImages).sort();
  const services = containers.map((container) => labels(container)['com.docker.compose.service']);
  assert.equal(containers.length, expectedServices.length, 'unexpected or missing Compose project member count');
  assert.equal(new Set(services).size, services.length, 'duplicate Compose service membership');
  const byService = new Map(containers.map((container) => [labels(container)['com.docker.compose.service'], container]));
  assert.deepEqual([...byService.keys()].sort(), expectedServices, 'unexpected or missing Compose project member');
  assert.equal(state?.containers?.length, expectedServices.length, 'ownership state member count mismatch');
  for (const service of expectedServices) {
    const stateEntry = state.containers.find((entry) => entry.service === service);
    assert(stateEntry, `missing ownership state for ${service}`);
    assertOwnedComposeContainer(byService.get(service), expectedContainer(service, stateEntry));
  }
  assertOwnedComposeNetwork(resources.network, state.networkId);
  if (requireVolume) assertOwnedComposeVolume(resources.volume, state.volumeName);
  return true;
}
export function assertLoopbackBindings(resource) { for (const [containerPort, hostBindings] of Object.entries(resource.HostConfig?.PortBindings ?? {})) for (const binding of hostBindings ?? []) assert.equal(binding.HostIp, '127.0.0.1', `unsafe ${containerPort} binding: ${binding.HostIp || '<empty>'}`); }
export function assertOwnedTempMarker(marker, expected) { assert.equal(marker.ownerLabel, expected.ownerLabel, 'temporary asset owner label mismatch'); assert.equal(marker.ownerValue, expected.ownerValue, 'temporary asset owner value mismatch'); assert.equal(marker.runId, expected.runId, 'temporary asset run identity mismatch'); }
export async function cleanupOwnedTempAsset(assetDir, markerPath, expected) { try { await access(assetDir); } catch (error) { if (error.code === 'ENOENT') return false; throw error; } const marker = JSON.parse(await readFile(markerPath, 'utf8')); assertOwnedTempMarker(marker, expected); await rm(assetDir, { recursive: true, force: true }); return true; }
