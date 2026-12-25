#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);

function forward(command) {
  const result = spawnSync(command, args, { stdio: 'inherit', windowsHide: true });
  if (result.error) throw new Error('无法启动指定的 context-autos CLI，请核对可执行文件路径。');
  process.exitCode = result.status ?? 1;
}

async function start() {
  const explicit = process.env.CONTEXT_AUTOS_CLI?.trim();
  if (explicit) return forward(explicit);

  const assets = join(skill, 'assets');
  const bundled = existsSync(join(assets, 'cli.tgz')) || existsSync(join(assets, 'cli.sha256'));
  const repository = resolve(skill, '../../..');
  const local = join(repository, 'dist/modules/cli/src/main.js');
  if (!bundled) {
    const probe = spawnSync('context-autos', ['setup', 'help'], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
    if (probe.status === 0 && probe.stdout.includes('setup sources')) return forward('context-autos');
    if (existsSync(local) && existsSync(join(repository, 'package.json'))
      && JSON.parse(readFileSync(join(repository, 'package.json'), 'utf8')).name === 'context-autos') {
      process.argv[1] = local;
      return import(pathToFileURL(local).href);
    }
  }
  const { installCli } = await import('./install-cli.mjs');
  process.argv[1] = await installCli(bundled ? assets : undefined);
  await import(pathToFileURL(process.argv[1]).href);
}

try {
  await start();
} catch (error) {
  const message = error.message;
  if (args.includes('--json')) console.log(JSON.stringify({ error: { code: 'CLI_BOOTSTRAP_FAILED', message } }));
  else console.error('context-autos: ' + message);
  process.exitCode = 1;
}
