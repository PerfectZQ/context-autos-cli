# Context autos CLI 和 Skill

在本机初始化资料库，识别可采集的 Agent 资料，按需导入并查询原文。

[下载完整包](https://github.com/PerfectZQ/context-autos-cli/archive/refs/heads/main.zip) · [查看 Skill](skills/context-autos/SKILL.md) · [版本记录](https://github.com/PerfectZQ/context-autos-cli/releases)

## 一次安装 CLI 和 Skill

准备 Node.js 24.x（至少 24.15.0）、npm 和系统 tar。在目标工程中运行以下命令，或下载完整包后运行解压目录中的 `skills/context-autos/install.mjs`。

```sh
git clone --depth=1 https://github.com/PerfectZQ/context-autos-cli.git
node context-autos-cli/skills/context-autos/install.mjs --project .
```

安装器校验随附的 CLI，将它和锁定的依赖装到 `~/.context.autos/cli`，再把 Skill 绑定到当前工程的 `.agents/skills/context-autos`。不会修改工程的 npm 依赖或全局 PATH。安装后可以移走下载目录。

如需跨工程使用，将 `--project .` 换成 `--skills-dir "<Agent 的技能根目录>"`。只复制 Skill 目录的客户端会在首次调用时补装 CLI。已有同名 Skill 时请先备份。

让 Agent 使用 `context-autos` 检查本机并初始化。检索还需要 uv 和 Python 3.14。导入会话、启用持续采集或下载模型需要单独确认。

## 单独使用命令行

```sh
npm install --global https://raw.githubusercontent.com/PerfectZQ/context-autos-cli/main/skills/context-autos/assets/cli.tgz
context-autos setup status --json
context-autos setup sources --json
```

首次正式发布前，`main` 提供开发快照。正式版以 Releases 中的版本标签为准，独立 CLI 和完整 Skill 使用相同的 CLI 安装包。
