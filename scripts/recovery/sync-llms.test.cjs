'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { sync, OLD, NEW } = require('./sync-llms.cjs');
const data = fs.readFileSync(path.resolve(__dirname, '../../apps/web/public/llms.txt'), 'utf8').replaceAll('\r\n', '\n');
const link = '](https://www.longvon.com/en/smart-ring-sdk-api)';
const old = data.split('\n').filter(line => !line.includes(link)).join('\n');
const hash = s => createHash('sha256').update(s).digest('hex');

function setup(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'llms-test-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const control = path.join(dir, 'recovery');
  const publicDir = path.join(dir, 'public');
  const id = '20261220231100000-487c5561001d';
  const web = path.join(control, 'releases', id, 'web/apps/web');
  fs.mkdirSync(path.join(web, 'public'), { recursive: true });
  fs.mkdirSync(publicDir);
  const active = path.join(control, 'active.json');
  fs.writeFileSync(active, JSON.stringify({ id, phase: 'geo', webScript: path.join(web, 'server.js') }));
  const source = path.join(web, 'public/llms.txt');
  const file = path.join(publicDir, 'llms.txt');
  fs.writeFileSync(source, data);
  fs.writeFileSync(file, old, { mode: 0o644 });
  const backups = () => fs.readdirSync(control).filter(x => x.endsWith('.bak')).map(x => path.join(control, x));
  const run = (verify = async () => {}) => sync(control, publicDir, verify);
  return { run, control, file, source, active, backups, publicDir };
}

test('approved diff contains one SDK link and private sample quote', () => {
  assert.equal(hash(old), OLD);
  assert.equal(hash(data), NEW);
  assert.equal(data.split(link).length, 2);
  assert.ok(data.includes('private sample quote'));
});

test('atomic update, private backup, permission preservation and idempotent recheck', async t => {
  const { run, file, backups, publicDir } = setup(t);
  const before = fs.statSync(file);
  let checks = 0;
  const verify = async () => { checks++; assert.equal(fs.readFileSync(file, 'utf8'), data); };
  assert.equal(await run(verify), 'SYNC_VERIFIED');
  assert.equal(await run(verify), 'ALREADY_CURRENT');
  assert.equal(checks, 2);
  assert.equal(backups().length, 1);
  assert.equal(fs.readFileSync(backups()[0], 'utf8'), old);
  if (process.platform === 'linux') {
    assert.equal(fs.statSync(backups()[0]).mode & 0o077, 0);
    for (const k of ['uid', 'gid', 'mode']) assert.equal(fs.statSync(file)[k], before[k]);
  }
  assert.deepEqual(fs.readdirSync(publicDir), ['llms.txt']);
});

test('failed public verification restores prior bytes and releases lock', async t => {
  const { run, file, control } = setup(t);
  await assert.rejects(run(async () => { throw new Error('HTTP failure'); }), /HTTP failure/);
  assert.equal(fs.readFileSync(file, 'utf8'), old);
  assert.ok(!fs.existsSync(path.join(control, 'deployment.lock')));
});

for (const name of ['source', 'file', 'active']) {
  test('refuse unexpected ' + name + ' without writing', async t => {
    const f = setup(t);
    fs.writeFileSync(f[name], '{}');
    await assert.rejects(f.run());
    assert.equal(fs.readFileSync(f.file, 'utf8'), name === 'file' ? '{}' : old);
    assert.equal(f.backups().length, 0);
  });
}

test('leave concurrent deployment lock alone', async t => {
  const { run, file, control } = setup(t);
  const lock = path.join(control, 'deployment.lock');
  fs.mkdirSync(lock);
  await assert.rejects(run(), { code: 'EEXIST' });
  assert.ok(fs.existsSync(lock));
  assert.equal(fs.readFileSync(file, 'utf8'), old);
});

test('do not overwrite an unrelated update during rollback', async t => {
  const { run, file } = setup(t);
  await assert.rejects(run(async () => { fs.writeFileSync(file, 'other'); }), /refusing destructive rollback/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'other');
});

test('reject destination symlink', { skip: process.platform !== 'linux' }, async t => {
  const { run, file } = setup(t);
  fs.renameSync(file, file + '.real');
  fs.symlinkSync(file + '.real', file);
  await assert.rejects(run(), /destination link/);
  assert.equal(fs.readFileSync(file, 'utf8'), old);
});
