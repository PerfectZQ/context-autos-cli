#!/usr/bin/env node
import { homedir } from 'node:os';
import { resolve } from 'node:path';

// 独立分发包解压到临时目录也能安装。绑定目标工程或用户目录，不依赖解压位置。
const [option = '--project', target, ...extra] = process.argv.slice(2);
if (!['--project', '--skills-dir'].includes(option) || extra.length || process.argv.length > 2 && !target?.trim()) {
  console.error('用法：node context-autos/install.mjs [--project <工程目录> | --skills-dir <技能根目录>]');
  process.exit(1);
}
const directory = resolve(target ?? '.');
process.chdir(option === '--project' ? directory : homedir());
process.argv.splice(2, process.argv.length, 'skill', 'install', option, directory);
await import('./scripts/context-autos.mjs');
