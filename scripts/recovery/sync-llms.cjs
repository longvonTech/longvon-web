'use strict';
// Manual repair of the public copy only. Both versions are pinned to the approved release.
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');

const OLD = '4f5479555e08a93e1c881a06886a194ea519b6f3f4536471aa85b62fc461ab99';
const NEW = '719db84108415df9bcf177db5340154ff0594ca76905d389cf873b13ffc78935';
const hash = data => createHash('sha256').update(data).digest('hex');

function readFile(file) {
  const stat = fs.lstatSync(file);
  assert.ok(stat.isFile() && stat.nlink === 1 && stat.size < 65536, 'Expected one small regular file');
  const data = fs.readFileSync(file);
  return { stat, data, digest: hash(data) };
}

function replace(file, data, previous) {
  const temp = path.join(path.dirname(file), '.llms-' + randomUUID());
  const fd = fs.openSync(temp, 'wx', 0o600);
  try {
    const { uid, gid, mode, ino, dev } = previous.stat;
    fs.writeFileSync(fd, data);
    if (process.platform === 'linux') fs.fchownSync(fd, uid, gid);
    fs.fchmodSync(fd, mode & 0o777);
    fs.fsyncSync(fd);
    const current = readFile(file);
    assert.ok(current.stat.ino === ino && current.stat.dev === dev && current.digest === previous.digest,
      'Concurrent change to llms.txt');
    fs.renameSync(temp, file);
  } finally {
    fs.closeSync(fd);
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

async function sync(control, publicDir, verify) {
  const lock = path.join(control, 'deployment.lock');
  fs.mkdirSync(lock, { mode: 0o700 });
  try {
    const active = JSON.parse(fs.readFileSync(path.join(control, 'active.json'), 'utf8'));
    assert.equal(active.phase, 'geo');
    assert.match(active.id, /^\d{17}-[0-9a-f]{12}$/);
    const web = path.join(control, 'releases', active.id, 'web/apps/web');
    assert.equal(active.webScript, path.join(web, 'server.js'), 'Unexpected active release path');
    const source = path.join(web, 'public/llms.txt');
    const file = path.join(publicDir, 'llms.txt');
    assert.equal(fs.realpathSync(source), source, 'Unexpected source link');
    assert.equal(fs.realpathSync(file), file, 'Unexpected destination link');
    const next = readFile(source);
    assert.equal(next.digest, NEW, 'Active package differs from approved llms.txt');
    const prior = readFile(file);
    if (prior.digest === NEW) {
      await verify();
      return 'ALREADY_CURRENT';
    }
    assert.equal(prior.digest, OLD, 'Unknown public file, refusing overwrite');
    const backup = path.join(control, 'llms-' + randomUUID() + '.bak');
    fs.writeFileSync(backup, prior.data, { flag: 'wx', mode: 0o600 });
    const saved = readFile(backup);
    assert.equal(saved.digest, OLD, 'Backup verification failed');
    console.log('Verified private backup', path.basename(backup));
    replace(file, next.data, prior);
    try {
      assert.equal(readFile(file).digest, NEW, 'Published bytes differ');
      await verify();
      assert.equal(readFile(file).digest, NEW, 'Public file changed during verification');
      return 'SYNC_VERIFIED';
    } catch (err) {
      const installed = readFile(file);
      assert.equal(installed.digest, NEW, 'Unexpected change, refusing destructive rollback');
      replace(file, saved.data, installed);
      assert.equal(readFile(file).digest, OLD, 'Rollback failed');
      console.error('PREVIOUS_FILE_RESTORED');
      throw err;
    }
  } finally {
    fs.rmdirSync(lock);
  }
}

async function verifyPublic() {
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch('https://www.longvon.com/llms.txt', {
        redirect: 'error', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(8000)
      });
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type') || '', /^text\/plain\b/i);
      assert.equal(hash(Buffer.from(await res.arrayBuffer())), NEW, 'Public response differs');
      return;
    } catch (err) {
      if (i === 4) throw err;
      await delay(2000);
    }
  }
}

module.exports = { sync, NEW, OLD };
if (process.argv[1] === '-' && process.argv[2] === '--publish-llms') {
  assert.equal(process.platform, 'linux');
  sync('/root/mateyou/_recovery', '/var/www/mateyou', verifyPublic)
    .then(result => console.log(result, NEW))
    .catch(err => { console.error(err.message); process.exitCode = 1; });
}
