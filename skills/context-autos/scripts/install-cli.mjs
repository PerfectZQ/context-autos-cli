import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const windows = process.platform === 'win32';
const tar = windows ? join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : '/usr/bin/tar';
const home = join(homedir(), '.context.autos', 'cli');
const entry = 'dist/modules/cli/src/main.js';

function run(command, args, cwd, failure, capture = false) {
  const result = spawnSync(command, args, {
    cwd, windowsHide: true, encoding: 'utf8', stdio: ['ignore', capture ? 'pipe' : 2, 2],
  });
  if (result.status !== 0) throw new Error(failure);
  return result.stdout;
}

function digest(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

// Git 只分发版本与摘要。完整 Skill 已含 CLI，不访问网络下载归档。
async function downloadAssets(temp, assets) {
  const base = 'https://raw.githubusercontent.com/PerfectZQ/context-autos-cli/main/skills/context-autos/assets/';
  async function download(name, url = base + name) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(300_000) });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      writeFileSync(join(temp, name), new Uint8Array(await response.arrayBuffer()));
    } catch (error) {
      throw new Error('无法从 GitHub 下载 ' + name + '，请检查网络或使用包含 assets 的完整 Skill 包。' + error.message);
    }
  }
  if (!assets) await download('cli.sha256');
  const pinned = assets && join(assets, 'cli.version');
  if (!pinned || !existsSync(pinned)) await download('cli.version');
  const version = readFileSync(pinned && existsSync(pinned) ? pinned : join(temp, 'cli.version'), 'utf8').trim();
  if (!/^\d+\.\d+\.\d+$/u.test(version)) throw new Error('CLI 发布版本无效。');
  const name = `context-autos-${version}-${process.platform}-${process.arch}.tgz`;
  await download('cli.tgz', `https://github.com/PerfectZQ/context-autos-cli/releases/download/v${version}/${name}`);
  return temp;
}

function installDependencies(root) {
  const args = ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'];
  const npm = join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
  const failure = 'CLI 依赖安装失败，请检查 npm 和网络后重试。';
  if (windows) run(process.execPath, [npm, ...args], root, failure);
  else run('npm', args, root, failure);
  const help = run(process.execPath, [entry, 'setup', 'help'], root, '无法启动安装包中的 CLI。', true);
  if (!help.includes('setup sources')) throw new Error('CLI 未提供 setup sources，请更新完整 Skill 包。');
}

function installPackage(assets, temp, hash) {
  const archive = join(assets, 'cli.tgz');
  if (digest(archive) !== hash) throw new Error('CLI 安装包校验失败。请重新获取完整 Skill。');
  const root = join(temp, 'package');
  run(tar, ['-xzf', archive], temp, '无法解压 CLI 安装包，请检查系统 tar。');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  if (manifest.name !== 'context-autos' || !existsSync(join(root, entry))) throw new Error('CLI 安装包缺少 context-autos 入口。');
  if (manifest.os?.[0] !== process.platform || manifest.cpu?.[0] !== process.arch) {
    throw new Error(`CLI 包的平台或架构不匹配，请获取 ${process.platform}-${process.arch} 版本的完整 Skill。`);
  }
  const program = join(root, 'dist/modules/data/native', windows ? 'context-data.exe' : 'context-data');
  if (!existsSync(program)) throw new Error('CLI 包缺少独立采集程序，请重新获取完整 Skill。');
  console.error('正在本机安装 Context Autos CLI 和锁定的运行依赖…');
  installDependencies(root);
  // 只发布已验证的完整目录。其他进程先完成时复用同一份安装。
  try { renameSync(root, join(home, hash)); }
  catch (error) {
    if (!['EEXIST', 'ENOTEMPTY', 'EPERM'].includes(error.code) || !existsSync(join(home, hash, entry))) throw error;
  }
}

export async function installCli(assets) {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major !== 24 || minor < 15) throw new Error('请使用 Node.js 24.15.0 或更高的 24.x 版本和 npm。');
  const current = join(home, 'current');
  let hash = assets ? readFileSync(join(assets, 'cli.sha256'), 'utf8').trim()
    : existsSync(current) ? readFileSync(current, 'utf8').trim() : null;
  if (hash !== null && !/^[a-f0-9]{64}$/u.test(hash)) throw new Error('CLI 校验值无效。');
  if (hash && existsSync(join(home, hash, entry))) return join(home, hash, entry);
  mkdirSync(home, { recursive: true, mode: 0o700 });
  const temp = mkdtempSync(join(home, '.install-'));
  try {
    if (!assets || !existsSync(join(assets, 'cli.tgz'))) {
      const pinned = Boolean(assets);
      assets = await downloadAssets(temp, assets);
      if (!pinned) hash = readFileSync(join(assets, 'cli.sha256'), 'utf8').trim();
    }
    installPackage(assets, temp, hash);
    writeFileSync(join(temp, 'current'), hash);
    renameSync(join(temp, 'current'), current);
    return join(home, hash, entry);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
