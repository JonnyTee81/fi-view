import assert from 'node:assert/strict';
import test from 'node:test';
import { access, mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildTeardownPlan, isConfirmedMissingResource, teardown } from './cli.mjs';
import {
  assertLoopbackBindings, assertOwnedComposeContainer, assertOwnedComposeNetwork, assertOwnedComposeProject, assertOwnedComposeVolume,
  assertOwnedTempMarker, cleanupOwnedTempAsset, networkName, ownerLabel, ownerValue, projectId, serviceImages, volumeName,
} from './resourceSafety.mjs';
import { validateMigrationManifest } from './scripts/migrationManifest.mjs';

const state = { projectId, networkId: 'network-owned', volumeName, containers: Object.keys(serviceImages).map((service) => ({ service, id: `${service}-id`, name: `${projectId}-${service}-1` })) };
const container = (service, overrides = {}) => ({ Id: `${service}-id`, Name: `${projectId}-${service}-1`, Config: { Image: serviceImages[service], Labels: { 'com.docker.compose.project': projectId, [ownerLabel]: ownerValue, 'com.docker.compose.service': service } }, ...overrides });
const resources = (overrides = {}) => ({ containers: Object.keys(serviceImages).map((service) => container(service)), network: { Id: 'network-owned', Name: networkName, Labels: { 'com.docker.compose.project': projectId, [ownerLabel]: ownerValue, 'com.docker.compose.network': 'integration' } }, volume: { Name: volumeName, Labels: { 'com.docker.compose.project': projectId, [ownerLabel]: ownerValue } }, ...overrides });
const assertDestructivePlan = (input) => { assertOwnedComposeProject(input, state); return input.containers.map((resource) => resource.Id); };

test('accepts valid Compose-owned project resources', () => assert.doesNotThrow(() => assertDestructivePlan(resources())));
test('rejects unknown and missing migrations while preserving deterministic manifest order', () => {
  assert.deepEqual(validateMigrationManifest(['001_first.sql', '002_second.sql'], { migrations: ['001_first.sql', '002_second.sql'] }), ['001_first.sql', '002_second.sql']);
  assert.throws(() => validateMigrationManifest(['001_first.sql', '003_unknown.sql'], { migrations: ['001_first.sql', '002_missing.sql'] }), /Unknown or unmapped/);
  assert.throws(() => validateMigrationManifest(['001_first.sql'], { migrations: ['001_first.sql', '002_missing.sql'] }), /Missing expected/);
});
test('rejects incorrect owner, service, image, ID, network, volume and missing evidence', () => {
  assert.throws(() => assertDestructivePlan(resources({ containers: [container('db', { Config: { ...container('db').Config, Labels: { ...container('db').Config.Labels, [ownerLabel]: 'foreign' } } }), ...Object.keys(serviceImages).slice(1).map((service) => container(service))] })), /ownership/);
  assert.throws(() => assertOwnedComposeContainer(container('db', { Config: { ...container('db').Config, Labels: { ...container('db').Config.Labels, 'com.docker.compose.service': 'foreign' } } }), { name: `${projectId}-db-1`, id: 'db-id', service: 'db', image: serviceImages.db }), /service/);
  assert.throws(() => assertDestructivePlan(resources({ containers: [container('db', { Config: { ...container('db').Config, Image: 'foreign:image' } }), ...Object.keys(serviceImages).slice(1).map((service) => container(service))] })), /image/);
  assert.throws(() => assertOwnedComposeContainer(container('db'), { name: `${projectId}-db-1`, id: 'changed-id', service: 'db', image: serviceImages.db }), /identity/);
  assert.throws(() => assertOwnedComposeNetwork({ Id: 'foreign', Name: networkName, Labels: {} }, 'network-owned'), /network/);
  assert.throws(() => assertOwnedComposeVolume({ Name: volumeName, Labels: {} }, volumeName), /volume/);
  assert.throws(() => assertDestructivePlan({ containers: [], network: resources().network, volume: resources().volume }), /unexpected or missing/);
  assert.throws(() => assertDestructivePlan(resources({ containers: [...resources().containers, container('db', { Name: `${projectId}-unexpected-1`, Config: { ...container('db').Config, Labels: { ...container('db').Config.Labels, 'com.docker.compose.service': 'unexpected' } } })] })), /unexpected or missing/);
});
test('does not produce a destructive plan for invalid resources or already removed resources', () => {
  let destructiveCalls = 0;
  assert.throws(() => { assertDestructivePlan(resources({ network: undefined })); destructiveCalls += 1; });
  assert.equal(destructiveCalls, 0);
  assert.throws(() => { assertDestructivePlan({ containers: [], network: undefined, volume: undefined }); destructiveCalls += 1; });
  assert.equal(destructiveCalls, 0);
});
test('teardown is a no-op only when all owned resources and state are absent', async () => {
  let destructiveCalls = 0;
  await teardown(false, {
    loadState: async () => null,
    composeServices: () => [],
    maybeInspect: () => null,
    dockerCompose: () => { destructiveCalls += 1; },
  });
  assert.equal(destructiveCalls, 0);
  assert.deepEqual(buildTeardownPlan({ state: null, members: [], network: null, volume: null, removeVolume: true }), { noOp: true, removeState: false });
});
test('teardown rejects orphan resources and inspection failures before Compose down', async () => {
  let destructiveCalls = 0;
  await assert.rejects(teardown(true, {
    loadState: async () => null,
    composeServices: () => [],
    maybeInspect: (kind) => kind === 'network' ? resources().network : null,
    dockerCompose: () => { destructiveCalls += 1; },
  }), /without ownership state/);
  await assert.rejects(teardown(true, {
    loadState: async () => state,
    composeServices: () => [],
    maybeInspect: () => { throw Object.assign(new Error('daemon unavailable'), { status: 1, stderr: 'permission denied' }); },
    dockerCompose: () => { destructiveCalls += 1; },
  }), /daemon unavailable/);
  assert.equal(destructiveCalls, 0);
  assert.equal(isConfirmedMissingResource({ status: 1, stderr: 'Error: No such object: absent' }, 'network'), true);
  assert.equal(isConfirmedMissingResource({ status: 1, stderr: 'permission denied' }, 'network'), false);
});
test('teardown rejects duplicate service membership through the lifecycle plan', () => {
  assert.throws(() => buildTeardownPlan({ state, members: [...resources().containers, container('db')], network: resources().network, volume: resources().volume, removeVolume: true }), /count|duplicate|unexpected/);
});
test('rejects unsafe bindings and accepts only loopback bindings', () => {
  assert.throws(() => assertLoopbackBindings({ HostConfig: { PortBindings: { '5432/tcp': [{ HostIp: '0.0.0.0' }] } } }), /unsafe/);
  assert.throws(() => assertLoopbackBindings({ HostConfig: { PortBindings: { '5432/tcp': [{ HostIp: '::' }] } } }), /unsafe/);
  assert.doesNotThrow(() => assertLoopbackBindings({ HostConfig: { PortBindings: { '8000/tcp': [{ HostIp: '127.0.0.1' }] } } }));
});
test('accepts only the harness-owned temporary asset marker and cleans it safely', async () => {
  const owner = { ownerLabel, ownerValue, runId: 'run-1' };
  assert.doesNotThrow(() => assertOwnedTempMarker(owner, owner));
  assert.throws(() => assertOwnedTempMarker({ ...owner, runId: 'run-2' }, owner), /run identity/);
  const assetDir = await mkdtemp(join(tmpdir(), 'vizflow-safety-'));
  const markerPath = join(assetDir, 'ownership.json');
  await mkdir(join(assetDir, 'assets'));
  await writeFile(markerPath, JSON.stringify(owner));
  assert.equal(await cleanupOwnedTempAsset(assetDir, markerPath, owner), true);
  await assert.rejects(access(assetDir));
  assert.equal(await cleanupOwnedTempAsset(assetDir, markerPath, owner), false);
});
