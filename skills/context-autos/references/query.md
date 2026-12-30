# Search by topic

Use `query run` to rank passages in existing indexes. Keep distinctive names and constraints in the query.

## Select a scope

Search authorized projects by default. For a named project, use the full project ID. Check `data status --json` and `learn status --json` if the scope or index coverage is unclear. The working directory does not select a project.

```bash
context-autos query run --learner all --query "incremental indexing" --limit 8 --json
```

Use `--learner bm25` for keyword retrieval. The default `all` uses all enabled learners. Check authorization before sending queries or passages to remote services, which may charge for use.

## Limit a query to specific documents

Replace placeholders with authorized IDs. Separate multiple document IDs with commas. The following example uses SAG2, which requires an enabled evidence decision model in `learners.sag.decision`.

```bash
context-autos query run --learner sag --project "<project-id>" --document "<document-id>" --query "incremental indexing" --limit 5 --max-chars 22000 --explain --json
```

`--limit` bounds the number of hits. `--max-chars` is shared by all passages. `--explain` requests diagnostics. Check status and sources before relying on a match. For a literal string or an unindexed source, use `data search` if available. Empty results do not authorize collection or rebuilding.

SAG2 scores a query-focused excerpt of each long passage. A hit keeps the original passage and its source location. When `diagnostics.stopReason` is `sufficient_evidence`, the first pass found strong evidence and skipped further expansion. The result may contain fewer hits than the requested limit. Verify the source before answering.

## Reuse one process for several queries

Start a session for one authorized project and a fixed document set.

```bash
context-autos query serve --project "<project-id>" --document "<document-id>" --learner bm25 --json
```

Send one JSON object per line on standard input, for example `{"query":"incremental indexing"}`. Read one complete JSON result per line. A request may narrow the document set with `documentIds`. If you omit the startup document filter, send a nonempty array of authorized IDs on every line.

Optional `deadlineMs` is a local Unix timestamp in milliseconds. Each query has up to 20 seconds, reserving two seconds before the deadline. With `--learner sag` you can set `candidateLimit` (2–100) and `maxHops` (0–2) together for one request. Close standard input to stop. Invalid requests and incomplete queries stop the process with a nonzero exit code.
