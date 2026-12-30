# Browse and search original data

```bash
context-autos data list --kind document --order recent --limit 6 --json
context-autos data search --kind document --query "incremental indexing" --json
context-autos data read --ref "<ca1-reference>" --context 2 --max-chars 12000 --json
```

Copy the complete `ca1.` reference from `items[].ref` or query provenance. For a recent change, compare the newest relevant document with earlier records. Distinguish event dates from update times. Continue a truncated passage with `nextRef` and `--context 0`.

Use `data search` for a case-sensitive literal scan independent of learner indexes. Use `data list` with the same scope to browse without a search term. For the latest records, use `data list --kind document --order recent`. It sorts all matching documents by `timelineAt`, newest first.

| What you need | Options |
| --- | --- |
| A phrase in an imported document | `--kind document --query "incremental indexing"` |
| An exact string in a stored capture | `--kind raw --view source --query "ECONNREFUSED"` |
| Decoded output, including escaped JSON | `--kind raw --view readable --query "connection refused"` |
| Earlier captures of the same source | `--kind raw --captures all` (the default is `latest`) |

```bash
context-autos data search \
  --kind raw --captures all \
  --view readable --query "connection refused" --json
```

By default, search all authorized projects. If the user specifies a narrower scope, add `--project`, `--source`, `--importer`, or `--id` as needed. Source scans return non-overlapping occurrences. Readable scans return matching records and may fall back to the source format. Check each result's `view` and the reported `limitations`.

### Verify a tool outcome

When the exact message is unknown, restrict `query run` to `--document-type codex_jsonl_execution_evidence,codex_server_execution_evidence`. Tool-only sessions can have execution evidence even without a final answer. BM25 and BGE-M3 normally include these documents after import and indexing. SAG2 excludes them by default through `selector.excludeDocumentTypes`.

Follow the raw reference to check the captured command, output, and exit status. A request to run a command, a partial capture, or a missing response cannot establish success.
