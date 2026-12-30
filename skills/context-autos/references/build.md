# Build an index

Building writes an index for imported documents. Confirm the requested learner, project, documents and any remote model use first. Read-only query access does not grant permission to build.

```bash
context-autos learn status --json
context-autos learn build --learner sag --project "<project-id>" --document "<document-id>" --json
```

The default build is incremental. To index a whole authorized project, omit the document filter. For keyword-only indexing use `--learner bm25`. Multiple document IDs are comma-separated. Use `--rebuild` only when reprocessing the entire selected scope is intended.

Check the target entry in `learners[]`, its `learnerId` and `result.documents` and `result.chunks` where present. Unchanged documents may be skipped. Query a known phrase in the same scope and verify the source. Clearing an index with `learn clear` requires separate authorization and an explicit learner.
