'use strict';

/**
 * 构建 6 个子应用静态产物,并暂存到主壳 <repo>/subapps/<app>/ 供 electron-builder
 * 通过 extraResources 打进桌面端(自包含打包)。
 *
 * 子应用源码位置优先级:
 *   1. 环境变量 SUBAPPS_SRC 指向的目录(内含 bid-extractor 等子目录)
 *   2. 主壳仓库的兄弟目录(默认 /home/jingle/opc/bid-*),CI 将各子应用 checkout 到此处
 *
 * 每个子应用取 frontend/ 子目录(若含 package.json)或仓库根目录,
 * 执行 `npm install && npm run build`,拷贝 dist -> subapps/<app>/。
 * 源码缺失时写入占位页,保证 extraResources 的 from 目录始终存在。
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 部分子应用(如 bid-compare 的 vue-tsc)构建内存压力大,提高子进程堆上限避免 OOM
process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, '--max-old-space-size=4096']
  .filter(Boolean)
  .join(' ');

const REPO_ROOT = path.resolve(__dirname, '..');
const SIBLING_ROOT = process.env.SUBAPPS_SRC || path.dirname(REPO_ROOT);
const SUB_APPS = [
  'bid-extractor',
  'bid-maker',
  'bid-typesetting',
  'bid-quotation',
  'bid-compare',
  'bid-checker',
];
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(label, command, args, cwd) {
  console.log(`\n▶ ${label}`);
  console.log(`  $ ${command} ${args.join(' ')}`);
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

/** 子应用工程目录(frontend/ 优先)与构建产物 dist 路径 */
function appProject(app) {
  const src = path.join(SIBLING_ROOT, app);
  const frontend = path.join(src, 'frontend');
  const root = fs.existsSync(path.join(frontend, 'package.json')) ? frontend : src;
  return { root, dist: path.join(root, 'dist') };
}

function writePlaceholder(app, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${app}</title></head><body><h1>子应用 ${app} 未打包</h1></body></html>\n`
  );
}

for (const app of SUB_APPS) {
  const outDir = path.join(REPO_ROOT, 'subapps', app);
  const { root, dist } = appProject(app);
  if (!fs.existsSync(path.join(root, 'package.json'))) {
    console.log(`\n⚠️ ${app} 源码不存在(${root}),写入占位页`);
    writePlaceholder(app, outDir);
    continue;
  }
  try {
    run(`安装依赖 ${app}`, NPM, ['install'], root);
    run(`构建 ${app}`, NPM, ['run', 'build'], root);
    if (!fs.existsSync(path.join(dist, 'index.html'))) {
      throw new Error(`构建产物缺少 ${dist}/index.html`);
    }
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.cpSync(dist, outDir, { recursive: true });
    console.log(`✅ ${app} -> subapps/${app}`);
  } catch (error) {
    console.error(`\n❌ ${app} 构建失败:${error.message}`);
    console.error(`   已写入占位页,子应用 ${app} 将不可用`);
    writePlaceholder(app, outDir);
  }
}

console.log('\n✅ 子应用构建暂存完成:');
for (const app of SUB_APPS) {
  const p = path.join(REPO_ROOT, 'subapps', app, 'index.html');
  console.log(`   subapps/${app}  ${fs.existsSync(p) ? 'index.html ✓' : '缺少 index.html'}`);
}
