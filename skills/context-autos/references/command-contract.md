# Context autos CLI reference

Use the launcher shown in [SKILL.md](../SKILL.md) before each command. Run `setup help`, `query help`, `data help`, or `learn help` for the options available in the installed version.

- [Installation and recovery](#installation-and-recovery)
- [Search original data](#search-original-data) · [Read query results](#read-query-results) · [Inspect a learner](#inspect-a-learner)
- [Pagination and errors](#pagination-and-errors)
- [Configure models and settings](#configure-models-and-settings) · [Confirm and save](#confirm-and-save) · [Collection options](#collection-options)

## Installation and recovery

The standalone installer needs Node.js 24.x (24.15.0 or later), npm, and the system `tar`. For standalone search, prepare uv and Python 3.14. The desktop app supplies its own runtime.

### Install the CLI and Skill together

Get the [complete distribution](https://github.com/PerfectZQ/context-autos-cli). From the target project, replace `<distribution>` with the path to the extracted repository.

```bash
node "<distribution>/skills/context-autos/install.mjs" --project .
```

For a user-wide installation, replace `--project .` with `--skills-dir "<skills-root>"`. Supply the parent directory that holds the agent's skills. Back up any existing copy before replacing it.

Open the **installed** `context-autos/SKILL.md` under the project's `.agents/skills` or the chosen skills root. Run its [setup status check](../SKILL.md#set-up-this-machine) to verify the binding.

### Run a copied Skill

Keep the entire directory, including `scripts/`. A client that only copies files defers CLI installation until the first invocation. Use the directory containing the copied `SKILL.md` for `<skill-dir>`.

```bash
node "<skill-dir>/scripts/context-autos.mjs" setup status --json
```

The launcher honors an explicit `CONTEXT_AUTOS_CLI` first, then uses the bundled CLI. Without a bundle, it checks for a compatible CLI on `PATH`, a local source build, and a managed installation before downloading from the public GitHub repository.

The installer checks SHA-256 and installs locked dependencies under `~/.context.autos/cli`. It leaves the project's dependencies and global `PATH` unchanged. If verification fails, obtain a fresh complete distribution. Never bypass verification or substitute a similarly named npm package.

If a bound launcher fails, check the original user account, workspace, CLI, and configuration paths. Preserve the existing Skill and restore the missing path or rebind to the same workspace.

## Search original data

Use `data search` for a case-sensitive literal scan independent of learner indexes. Use `data list` with the same scope to browse without a search term. For the latest records, use `data list --kind document --order recent`. It sorts all matching documents by `timelineAt`, newest first.

| What you need | Options |
| --- | --- |
| A phrase in an imported document | `--kind document --query "release freeze"` |
| An exact string in a stored capture | `--kind raw --view source --query "ECONNREFUSED"` |
| Decoded output, including escaped JSON | `--kind raw --view readable --query "connection refused"` |
| Earlier captures of the same source | `--kind raw --captures all` (the default is `latest`) |

```bash
node .agents/skills/context-autos/scripts/context-autos.mjs data search \
  --kind raw --captures all \
  --view readable --query "connection refused" --json
```

By default, search all authorized projects. If the user specifies a narrower scope, add `--project`, `--source`, `--importer`, or `--id` as needed. Source scans return non-overlapping occurrences. Readable scans return matching records and may fall back to the source format. Check each result's `view` and the reported `limitations`.

### Verify a tool outcome

When the exact message is unknown, restrict `query run` to `--document-type codex_jsonl_execution_evidence,codex_server_execution_evidence`. Tool-only sessions can have execution evidence even without a final answer. BM25 and BGE-M3 normally include these documents after import and indexing. SAG2 excludes them by default through `selector.excludeDocumentTypes`.

Follow the raw reference to check the captured command, output, and exit status. A request to run a command, a partial capture, or a missing response cannot establish success.

## Read query results

Check `learnerResults` for failures and coverage before interpreting `hits` or ranked `documents`. One learner preserves its own ranking. Multiple learners use the reported fusion `strategy`. Use `--document "<document-ids>"` to narrow a query and `--explain` for ranking diagnostics.

| Reference | Where to find it | How to use it |
| --- | --- | --- |
| `ca1.` document | `hits[].provenance[].ref`, `documents[].provenance.ref`, or a document item's `ref` | `data read --ref "<ca1-reference>"` |
| `ca1.` raw source | `hits[].provenance[].sources[].ref` or a raw item's `ref` | `data read --ref "<ca1-reference>" --context 0` |
| `cs1.` learner object | `hits[].ref` or `learn search` | `learn read --ref "<cs1-reference>"` |

- **Text.** Resolve `contentRef`, `quoteRef`, and `readableTextRef` against `texts[]` by `id`. Slice `[start, end)` in Unicode code points. Explicit explanation bodies use `textRef`. Check `contentBudget.truncated` and `texts[].truncated` before quoting.
- **Evidence.** The `evidence` array merges overlapping spans within a document and keeps separate passages distinct. Follow the evidence IDs on each hit or document. Check `sourcesTruncated` for additional sources.
- **Location.** Preserve the returned locator and hash. Document offsets count Unicode code points. Raw locators use bytes, source lines, or a JSON Pointer. For an exact serialized field, use `--context 0`. If `precision` is `source`, cite the source without inventing a line number.

## Inspect a learner

Use `learn status --json` to discover the available `reading.kinds`, `defaultKind`, and `relations`. Keep the original project and document scope. A reference cannot grant wider access.

```bash
node .agents/skills/context-autos/scripts/context-autos.mjs learn search \
  --learner bm25 --project "<project-id>" --kind chunk --query "release freeze" --json
node .agents/skills/context-autos/scripts/context-autos.mjs learn read \
  --ref "<cs1-reference>" --json
node .agents/skills/context-autos/scripts/context-autos.mjs learn expand \
  --ref "<cs1-reference>" --relation neighbors --json
```

`learn search` matches literal, case-sensitive text. Omit `--query` to browse. These reads do not load models. BM25 exposes indexed terms, BGE-M3 returns vector metadata by default, and SAG2 scores describe one query. Request `--include-vectors` only when full vector values are necessary. Verify claims against the original document.

## Pagination and errors

| Condition | Next step |
| --- | --- |
| A body ends early | Read `nextRef` with the same reader. For `data read` use `--context 0`. |
| More results are available | Pass `nextCursor` to `--cursor`. Keep the scope, query, view, kind, reference, and relation unchanged. Continue until `exhausted=true`. |
| An exhaustive answer is required | Scan original records and disclose any limits. Ranked top-K results always have `exhaustive=false`. |
| `STALE_REF`, `STALE_REFERENCE`, `STALE_OR_OUT_OF_SCOPE`, or `STALE_CURSOR` | Repeat the scoped search and use fresh references. |
| `SCAN_BUDGET_TOO_SMALL` | Narrow the scan or raise `--max-scan-bytes` from the 8 MiB default up to 64 MiB for a large record. |
| `STORAGE_MISSING` or `SCHEMA_MISSING` | Report the missing resource and check `setup status --json`. Initialization requires a separate request. |

Check the process exit code and `error.code` / `error.message`. Report failed steps separately from empty results. To limit output, reduce `--limit` or `--max-chars`. Query text has a shared default budget of 12,000 characters and a maximum of 100,000.

## Configure models and settings

| Goal | Inspect | Preview |
| --- | --- | --- |
| Choose a model bundle | `setup models --json` | `setup models --plan auto --json` if `auto` is offered |
| Change individual settings | `setup config --schema` | `setup config --patch - --json` with a nonempty JSON object on standard input |

The automatic plan selects local models for answering questions, retrieval, and reranking. If only a remote plan is available, offer keyword search with BM25. Never switch to a remote service without approval.

For AI Partner, inspect `setup partner --json`. When the user requests a local model, use the `partnerModel` returned by installation in `setup partner --auth local --model "<partnerModel>" --json`. This saves the preference immediately. Before first setup, explain that computer access (files, commands and network), document lookup and contacts are enabled by default for personal tasks. Existing permissions are preserved. Have the user sign in or unlock remote credentials in the workbench. Keep secrets out of chat, arguments, and patches.

### Confirm and save

For `setup models --plan`, `setup config --patch`, and `setup sources --enable`, preview each change before applying it.

1. Explain what will change, including download size, settings to overwrite, data sent to remote providers, and potential costs. Obtain confirmation for that scope.
2. Repeat the preview with identical arguments and input, adding `--apply --content-hash "<content_hash>"` from that preview.
3. Verify the result. After a write or a conflict, reread the settings and generate a fresh preview for the next change.

## Collection options

Use [source discovery](../SKILL.md#collect-agent-records) first. A one-time import uses only the preview's `importArgs`. For scheduled collection, compare `planned` with `autoCollect`. Active schedules retain existing importers. Resuming a paused schedule uses only the new selection. Check `remoteIndexTargets` because indexing may send document fragments to a provider and incur charges.

| Explicit request | Operation |
| --- | --- |
| Make imported records searchable | Run `learn build --learner bm25 --project "<project-id>" --json`. Verify a known term and its source. The project filter limits indexing only. |
| Keep importing without building indexes | Use `data import --mode watch --quiet` with both approved `--source` and `--importer` filters. |
| Import and index continuously | Use `data listen --learner bm25 --quiet` with both approved filters. Other learners may call configured model providers. |
| Transfer data | Use `data export` or `data merge` for portable packages. Review the scope before sharing, since a source file may include other sessions. For `data restore` or `data sync`, confirm target directories and project mappings, then use `--dry-run` where supported. |

Relative `--patch` and `--output` paths resolve from the calling directory. Require separate authorization for a long-running process, index rebuild, `learn clear`, or writes to native client files.

### Prepare Codex App Server

Only perform this check when the user requests the App Server importer. Run it from the target project. The bound launcher supplies the project path automatically.

```bash
node .agents/skills/context-autos/scripts/context-autos.mjs setup sources \
  --prepare codex_server_importer --check --json
```

If installation or project trust is required, have the user run the command interactively without `--check --json`. Local file importers need no App Server preparation.
