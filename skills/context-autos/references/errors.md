# Pagination and errors

| Condition | Next step |
| --- | --- |
| A body ends early | Read `nextRef` with the same reader. For `data read` use `--context 0`. |
| More results are available | Pass `nextCursor` to `--cursor`. Keep the scope, query, view, kind, reference, and relation unchanged. Continue until `exhausted=true`. |
| An exhaustive answer is required | Scan original records and disclose any limits. Ranked top-K results always have `exhaustive=false`. |
| `STALE_REF`, `STALE_REFERENCE`, `STALE_OR_OUT_OF_SCOPE`, or `STALE_CURSOR` | Repeat the scoped search and use fresh references. |
| `SCAN_BUDGET_TOO_SMALL` | Narrow the scan or raise `--max-scan-bytes` from the 8 MiB default up to 64 MiB for a large record. |
| `STORAGE_MISSING` or `SCHEMA_MISSING` | Report the missing resource and check `setup status --json`. Initialization requires a separate request. |

Check the process exit code and `error.code` / `error.message`. Report failed steps separately from empty results. To limit output, reduce `--limit` or `--max-chars`. Query text has a shared default budget of 12,000 characters and a maximum of 100,000.
