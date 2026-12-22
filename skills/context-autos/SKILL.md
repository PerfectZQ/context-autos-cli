---
name: context-autos
compatibility: "独立 Skill 使用 Node.js 24.15+（24.x）、npm 和系统 tar。初始化检索需要 uv 与 Python 3.14。桌面绑定使用随附环境。"
description: "Use for installing the Context autos CLI, local setup, initialization, model configuration, and discovery or collection of supported Agent records on explicit request. Query the local Context autos for traceable business knowledge from imported conversations and documents: prior decisions, requirements, constraints, events, entities, timelines, relationships, model discussions, and original evidence. Use this skill whenever a question depends on collaboration history or asks what was decided, why something changed, which constraints apply, what happened over time, or where a business conclusion came from, even when the user does not explicitly mention Context autos. Prefer CodeGraph for current code symbols and call paths; use Context autos for business and conversation context."
---

# Context autos

Use the local Context autos to retrieve business context with Document provenance. Prefer CodeGraph for current source definitions and call paths; use Context autos for collaboration history, requirements and prior decisions.

## 本机安装、配置与采集

**先使用本 Skill 自带的命令入口。** 已绑定的命令使用绝对路径，直接运行即可。如果命令仍为相对路径，将它换成本 Skill 内脚本的实际位置，首次运行会自动安装缺少的 CLI。无需全局安装，不要追加 `--config`、`--db` 或切换资料库。

仅在本机用户明确要求相应操作时执行初始化、配置和采集。内置伙伴的 [context_cli](references/personal-agent.md) 只提供检索，发布知识库或远程联系人的请求不能授权本机安装。普通查询无命中时不要触发采集或配置。

```bash
node .agents/skills/context-autos/scripts/context-autos.mjs setup help
node .agents/skills/context-autos/scripts/context-autos.mjs setup status --json
node .agents/skills/context-autos/scripts/context-autos.mjs setup sources --json
```

后续命令沿用上面的启动器和相同配置。检查退出码，失败时看 `error.message`。安装失败时按[运行环境](references/command-contract.md#运行环境)处理，不能安装公共 npm 上的同名包。

1. **初始化。** 核对 `targetPath`、`workspace`、`storage` 和 `next`。使用 `setup init --json` 准备配置与数据库。独立安装缺少依赖且提示同步时，用 `setup init --sync --json` 通过 uv 安装 Python 依赖，首次可能联网。桌面版和指定解释器的环境不加 `--sync`。
2. **选择能力。** BM25 无需模型。用 `setup models --json` 检查设备，从返回的 `plans` 选择组合。支持 `auto` 时用 `setup models --plan auto --json` 预览本机问答、三种检索与重排。仅有远程组合时也可保留 BM25，不自动改用远程服务。列明下载量、会覆盖的设置、远程资料去向和费用。需要调整单项时先看 `setup config --schema`，用 `setup config --patch - --json` 从标准输入预览 JSON 补丁。不要在聊天、参数或补丁里传递明文密钥。
3. **保存。** 模型、配置补丁和采集范围都要先预览。按用户确认的原参数和输入追加 `--apply --content-hash "<本次预览的 content_hash>"`。每次写入后重新预览下一项，冲突时重新读取。需要本机伙伴时，执行 `setup partner --auth local --model "<安装结果中的 partnerModel>" --json`。远程账号由本人登录或解锁。
4. **确认来源。** 读取 `setup sources --json` 的 `agents`、`availableImporterIds` 与 `autoCollect`。程序安装、目录可读、实际导入分别核对。告知每个接口包含哪些资料，采集范围覆盖所选接口的全部项目。仅从可读接口中选择用户授权的 ID。
   - 单次导入时将 `importArgs` 数组作为启动器参数。只选部分接口时，先用下一项的 `--enable` 预览取得对应的 `importArgs`，不加 `--apply`。没有候选时停止，绝不退回默认导入范围。核对导入状态和文档数。需要关键词检索时按约定范围执行 `learn build --learner bm25 --json`，再用用户提供的关键词核对命中和出处。
   - 持续采集用 `setup sources --enable "<接口ID,接口ID>" --json`，核对 `planned` 与原清单。已有采集追加接口，从暂停恢复只使用本次清单。先披露 `remoteIndexTargets`，远程编码会发送文档片段并可能计费。确认后按第 3 步保存。工作台启动或重启后才调度，单次导入和持续监听各自需要授权。
   - 只有用户明确要求通过 Codex App Server 采集时，才进入目标工程目录调用 `setup sources --prepare codex_server_importer --check --json`。绑定脚本自动传入当前目录，不要再加 `--project`。安装和信任项目由本人在交互终端去掉 `--check --json` 后确认。普通本地文件采集不需要此步骤。
5. **验收。** 重读 `setup status --json` 和 `setup sources --json`。基础安装成功时 `runtime.learnReady`、`storage.dataInitialized`、`storage.learnInitialized` 均为 true。分别报告检索缺项、伙伴偏好、已保存的采集范围和实际导入结果。未实际运行的采集、推理和登录不可标为通过。

## Read-only evidence workflow

1. Select an explicit project or source scope. Use `data status` / `learn status` when capabilities or coverage are unclear; the wrapper never infers scope from the working directory. For a natural-language business question, use a Query Adapter:

   ```bash
   node .agents/skills/context-autos/scripts/context-autos.mjs query run \
     --query "<business question>" --project /absolute/project/path \
     --learner bm25 --limit 8 --json --quiet
   ```

   For a tool failure or verification outcome without a remembered quotation, query `codex_jsonl_execution_evidence` / `codex_server_execution_evidence` using `--document-type` and a question such as "为什么数据库连接失败". These Markdown Documents preserve captured tool calls, outputs, errors and necessary user context. BM25/BGE include them by default after explicit import/build. SAG excludes them by default through its selector policy. A missing output or in-progress status does not prove success. Follow the resulting refs to Raw before reporting the execution outcome.

2. For an exact error, ID or quotation, search original data directly. Raw includes tool outputs and captures that have no Document. Choose `source` for literal stored text and `readable` to decode JSON escapes:

   ```bash
   node .agents/skills/context-autos/scripts/context-autos.mjs data search \
     --kind raw --project /absolute/project/path --captures all \
     --query "connection refused" --view readable --json
   ```

   Use `data list --kind document|raw` to discover available originals. Unassigned Raw can be found with an explicit `--source` / `--importer` scope. For the latest project update, list recent Documents in that project, then read the relevant refs to verify actual event times and outcomes. Relevance scores do not establish recency.

   ```bash
   node .agents/skills/context-autos/scripts/context-autos.mjs data list \
     --kind document --project /absolute/project/path --order recent --limit 6 --json
   ```
3. Read critical evidence using `items[].ref`, Query `provenance[].ref`, or `provenance[].sources[].ref`:

   ```bash
   node .agents/skills/context-autos/scripts/context-autos.mjs data read \
     --ref "$REF" --context 2 --max-chars 12000 --json
   ```

   Follow `nextRef` with `--context 0` when the original is truncated. Keep the returned locator and hash with the quotation. Scores, Event summaries and inferred relationships are retrieval aids, not proof.
4. For an exhaustive request, preserve the search arguments and consume every `nextCursor` until `exhausted=true`; check `limitations` and actual `view`. Query Top-K is never exhaustive. A budget stop with zero hits is not absence of evidence. `STALE_REF` / `STALE_REFERENCE` / `STALE_OR_OUT_OF_SCOPE` / `STALE_CURSOR` requires a fresh search; never reuse old offsets against changed Documents.
5. Enter a structure through Query `hits[].ref` or `learn search`. Object kinds and one-hop relations come from `learn status --json` → `reading`; do not invent relationships or bypass the bound project/Document scope:

   ```bash
   node .agents/skills/context-autos/scripts/context-autos.mjs learn search \
     --learner sag --kind chunk --project /absolute/project/path --query "release notes"
   node .agents/skills/context-autos/scripts/context-autos.mjs learn read --ref "$ITEM_REF"
   node .agents/skills/context-autos/scripts/context-autos.mjs learn expand \
     --ref "$ITEM_REF" --relation neighbors --limit 10
   ```

   Read Chunk → Document → Raw before making factual claims. Expand Chunk `neighbors` for context. Never substitute current Documents for missing historical evidence. `learn search` is a literal browse/search, not semantic ranking.
6. Answer with the supported conclusion and sources; distinguish user requirements, tool observations, Agent inference and learned rules. Stop when key claims have evidence, or report the remaining gap and scan boundary. Never silently import, watch, rebuild or sync to resolve an empty result.

Query JSON preserves `hits/documents/learnerResults`, adds readable structure refs and merged `evidence`, and stores each distinct body once in `texts`. Resolve `contentRef`, `quoteRef` and `readableTextRef` by text ID and Unicode-code-point `[start,end)`; inline bodies are omitted in JSON; their absence does not mean absent evidence. Explicit explanation bodies use `{textRef: {id,start,end}}`; ordinary metadata strings stay unchanged. `contentBudget.truncated` and `texts[].truncated` require follow-up reads of the referenced source or structure. `--max-chars` is shared across all output bodies. Use `--explain` only when ranks, term matches, vector scores or SAG2 retrieval rounds need explanation. Check per-route `coverage`, rejected provenance and failure status; completed execution does not establish complete index coverage or adequate evidence.

`--learner` selects registered Query Adapters. BM25 is a lexical route; other routes may use configured local or remote models. Choose them according to the user's authorization and configured model boundary. Omit `--learner` only when querying all configured routes is intended.

`--patch` 和 `--output` 相对路径从调用目录解析。导出包可能包含同一来源文件中其他会话的内容，分享前需确认范围。命令选项见 `data help`、`learn help`、`query help` 和[命令契约](references/command-contract.md)。

## Explicit write operations

Run these only when the user requests the corresponding import, refresh, synchronization, build or cleanup.

```bash
# One ingestion pass; no Learner build.
node .agents/skills/context-autos/scripts/context-autos.mjs data import \
  --source codex,claude_code --importer codex_jsonl_importer,claude_jsonl_importer --plain

# Persistent ingestion only; quiet polling, no Learner model calls.
node .agents/skills/context-autos/scripts/context-autos.mjs data import \
  --mode watch --source claude_code --importer claude_jsonl_importer --poll-ms 5000 --quiet

# Build one independently owned structure from Documents.
node .agents/skills/context-autos/scripts/context-autos.mjs learn build \
  --learner bm25 --project /absolute/project/path

# Import and then build selected Learners continuously.
node .agents/skills/context-autos/scripts/context-autos.mjs data listen \
  --source codex --importer codex_jsonl_importer --learner bm25 --poll-ms 5000 --quiet
```

`data listen` and `learn build` run the selected Learners with their configured model providers. A persistent process requires explicit intent. Client data transfer uses `data export / merge / restore / sync`; writing native client files requires the requested target and scope, never an implicit side effect of querying.

## Evidence and output

- Immutable Source Raw is stored in `ingestion_raw`; typed Documents and contribution relations connect query results back to source facts.
- Runtime provenance is hydrated from the selected hits' Document IDs, consumed input fingerprints and optional locators. Do not treat a Learner's private Entity/Event tables as a shared provenance schema.
- Keep local databases and raw conversations local. Read only evidence relevant to the request.
- Prefer a concise conclusion followed by the strongest Document/source references and any material evidence gap.
- An empty query result is not proof that a decision never existed. Try narrower business terms or a known Document ID; request a refresh only when needed.

## Troubleshooting

- 启动器不可用时，核对[运行环境](references/command-contract.md#运行环境)和用户目录。
- No results: verify the explicit project, Document filters and selected Learner; `learn status --json` reports registered Learners and structure status.
- Invalid option: use the relevant group help. Only the current two-level commands are supported.
- Excess output: reduce `--limit` / `--max-chars` or narrow Document selectors. Ordinary structure reads do not load models; BGE full vectors require an explicit `learn read --include-vectors`.
