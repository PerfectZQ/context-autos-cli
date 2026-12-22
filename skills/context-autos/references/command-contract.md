# Context autos command contract

## 运行环境

`context-autos skill install` 安装的 Skill 通过 `scripts/context-autos.mjs` 使用安装时的 Node、CLI 和工作台目录。按 SKILL.md 中的完整命令运行。绑定失效时保留原目录，确认原路径或备份后重新绑定，不要自动选择其他资料库。

[完整分发包](https://github.com/PerfectZQ/context-autos-cli)中的 `install.mjs` 可一次安装 CLI 和 Skill。在目标工程运行 `node "<分发包目录>/skills/context-autos/install.mjs" --project .`，或者用 `--skills-dir "<Agent 的技能根目录>"` 安装到用户目录。独立安装需要 Node.js 24.15.0 以上的 24.x 版本、npm 和系统 tar。

如果客户端只复制 Skill，直接执行 `node "<本 Skill 目录>/scripts/context-autos.mjs" setup status --json`。启动器优先使用用户明确指定的 `CONTEXT_AUTOS_CLI`，否则用随包的 CLI。没有随包文件时依次查找 PATH 上支持 `setup sources` 的 CLI、所在源码仓库的构建结果和用户目录中的已安装版本。仍找不到时自动从上述公开 GitHub 仓库下载。

首次安装校验 SHA-256，在 `~/.context.autos/cli` 下用 npm 安装锁定的依赖，不修改工程依赖或全局 PATH。网络或校验失败时重新获取完整包，不要跳过校验。独立运行检索需要 uv 与 Python 3.14。桌面版使用已绑定的随附环境。

## Command hierarchy

| Group | Actions |
|---|---|
| `setup` | `status`, `init`, `config`, `models`, `partner`, `sources` |
| `data` | `list`, `search`, `read`, `status`, `import`, `listen`, `report`, `export`, `merge`, `restore`, `sync` |
| `learn` | `search`, `read`, `expand`, `build`, `clear`, `status` |
| `query` | `run` |

A bare group displays help. Executing an operation requires the action. Use `<group> help` for its options. There are no standalone action aliases or legacy search/inspect envelopes.

## Query result

`query run --json` returns the current federated Query report directly: `query`, `strategy`, `rrfK`, `learners`, `hits`, `documents` and `learnerResults`. Single-route results retain that Learner's ranking; multiple routes use the reported fusion strategy.

Use returned Document IDs and hydrated provenance for source attribution. A score or inferred relationship does not independently prove a source claim. Do not assume a hit has a universal Entity/Event schema. Use `--document <id,...>` for a narrower query. Each built-in hit carries a `cs1.` structure ref consumed by `learn read`; hydrated Document/Raw references use `ca1.` and are consumed by `data read`.

The default response stores bodies in `texts[]`; `contentRef/quoteRef/readableTextRef` contain `{id,start,end}` using Unicode code points within the referenced text. `evidence[]` merges overlapping Document intervals while keeping disjoint evidence; each hit and fused Document links its evidence IDs. Inline `content/quote/readableText` are omitted. Explicit explanation bodies use `{textRef: {id,start,end}}`; do not infer text references from field names. Read the underlying structure/Document when a text is truncated. `--max-chars` defaults to 12000 (maximum 100000), shared across unique bodies. `--explain` includes private route metadata and execution diagnostics; the default retains ranks, refs, scope, coverage and route failures. Top-K always reports `exhaustive=false`.

## Learner structures

- `learn search --learner <id> [--kind <type>] [--query <literal>]` uses case-sensitive literal matching; omit query to browse. It never encodes a semantic query or loads a model.
- `learn read --ref <ref>` returns the object, content semantics, source status, Document/Raw provenance and available relations. Use `nextRef` to continue a truncated body. BM25 adds actual indexed terms (first 80, with a truncation flag); BGE adds vector dimensions, encoding space and digest, with full values only under `--include-vectors`.
- `learn expand --ref <ref> --relation <name>` returns one page of one relation. Read `exhausted/nextCursor`; preserve query, kind, ref, relation and scope during pagination. Any database write may conservatively invalidate a structure cursor.
- Shared scope flags: `--project`, `--document`, `--document-type`, `--platform`, `--source-kind`, `--raw-id`, `--updated-after`, `--updated-before`. Scope in a ref is intersected with the new request and current Learner defaults; refs are not authorization.
- `learn status --json` exposes `reading.kinds/defaultKind/relations`. BM25, BGE-M3 and SAG2 expose `chunk` and the `neighbors` relation.
- SAG2 retrieval rounds and evidence scores are specific to each query. Read the cited Document and Raw before attributing a fact.
- Structure defaults: 20 objects (maximum 100), 12000 shared content characters (maximum 100000). Read errors include `STORAGE_MISSING`, `SCHEMA_MISSING`, `STALE_REFERENCE`, `STALE_OR_OUT_OF_SCOPE`, `STALE_CURSOR`, and invalid kind/relation; they are not empty answers.

## Original data

- `data list/search` requires `--kind document|raw`. Scope is explicit: `--project`, `--source`, `--importer`, `--id`; Raw `--captures latest|all` defaults to latest.
- `data search --query` is a case-sensitive literal scan, independent of Learner indexes. `--view readable` decodes registered Raw formats; unsupported or malformed formats report a source fallback. Source search returns non-overlapping occurrences; readable search returns matching records.
- The JSON result reports `scope`, `items[].ref`, `exhausted`, `nextCursor`, actual hit `view`, and `limitations`. Continue with the same scope, query and view. Snapshot or scope changes reject the cursor.
- `data read --ref` returns bounded `text`, an explicit `locator`, and `nextRef` for continuation. Document coordinates are Unicode code points; Raw coordinates are bytes, source lines, or a JSON Pointer into an immutable JSON capture. JSON Pointer reads preserve the original serialized value and return `precision=field`; use `--context 0` for the exact field. A raw ref never interprets Document offsets. Shared History reads filter each record by project, including continuation.
- Query provenance includes the same readable references. Missing source coordinates use `precision=source`, never a guessed line.
- Defaults: 20 results, 12000 output characters, 8 MiB scan budget. `--max-scan-bytes` can grow to 64 MiB for a large JSON record; non-shared Raw can always be scanned in `source` windows. Use each action's `--help` for current bounds.
- Reads emit JSON by default. Errors have `error.code/message` and exit nonzero; in particular `STORAGE_MISSING`, `SCHEMA_MISSING`, `STALE_REF`, `STALE_CURSOR`, and `SCAN_BUDGET_TOO_SMALL` are not empty results.

## Execution evidence

`codex_jsonl_execution_evidence` and `codex_server_execution_evidence` are separate Markdown Document types. Their parts map Document code-point spans to Raw lines or JSON Pointers. Tool-only sessions can produce evidence without a final-answer conversation Document. Unknown records, encrypted content and incomplete captures remain in Raw; the projection never invents an output or success status. The Document fingerprint follows meaningful content, while a telemetry-only change can update Raw locators without requiring a rebuild.

Use `query run --document-type codex_jsonl_execution_evidence,codex_server_execution_evidence --project <path> --learner bm25 --query "为什么数据库连接失败" --json` for a natural-language lexical search; an authorized, configured BGE route can provide vector retrieval. No match can reflect missing import/build coverage. Do not automatically refresh. SAG opts in only when its configured `selector.excludeDocumentTypes` no longer excludes these types.

## Operation boundaries

- `data import` collects Source Raw and materializes Documents. `--mode watch` repeats this without running Learners.
- `data listen` continuously imports and builds selected Learners.
- `learn build` runs selected Learners; `learn clear` removes their selected derived structures; `learn status` inspects Registry and structure state.
- `query run` retrieves through selected Query Adapters. It does not start import or build, but model/network use depends on each selected Adapter's configuration.
- `data list/search/read` and `learn search/read/expand` never initialize storage, creates directories, repairs projections or loads models. Query also never initializes or migrates storage.
- `data export/merge` writes portable Document packages; `data restore/sync` can write native client data. Use explicit target homes, project mappings and `--dry-run` as appropriate to the requested task.

Raw sources returned by data, structure and Query reads share `raw_id`, `relationId`, `documentLocator`, `rawLocator`, `precision` and `ref`. Source-list limits may differ; always check `sourcesTruncated`.
