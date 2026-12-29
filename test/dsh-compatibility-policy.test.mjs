import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import semver from 'semver';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const policy = JSON.parse(await readFile(new URL('../compatibility/policy.json', import.meta.url), 'utf8'));

test('不声明 DSH 安装版本限制，包括旧桌面壳最低版本', () => {
    assert.equal(Object.hasOwn(pkg.engines ?? {}, 'dsh'), false);
    assert.equal(Object.hasOwn(pkg.dsBot ?? {}, 'min'), false);
    assert.equal(policy.schemaVersion, 2);
    assert.equal(policy.hostVersionRestriction, false);
    assert.equal(Object.hasOwn(policy, 'supportedRuntimeRange'), false);
});

test('不通过 DSH peer 依赖重新引入宿主版本限制', () => {
    const peers = Object.keys(pkg.peerDependencies ?? {});
    assert.deepEqual(peers.filter(name => name === '@deepseek-ai/dsh' || name.startsWith('@deepseek-ai/dsh-')), []);
});

test('历史实测版本保持独立且格式有效，不作为安装白名单', () => {
    assert.ok(Array.isArray(policy.verifiedRuntimeVersions));
    assert.ok(policy.verifiedRuntimeVersions.includes(pkg.dsh.verifiedDsh));
    assert.equal(new Set(policy.verifiedRuntimeVersions).size, policy.verifiedRuntimeVersions.length);
    for (const version of policy.verifiedRuntimeVersions) assert.ok(semver.valid(version), version);
});
