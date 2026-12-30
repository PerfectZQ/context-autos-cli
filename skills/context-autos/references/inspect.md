# Inspect a learner

Use `learn status --json` to discover the available `reading.kinds`, `defaultKind`, and `relations`. Keep the original project and document scope. A reference cannot grant wider access.

```bash
context-autos learn search \
  --learner bm25 --project "<project-id>" --kind chunk --query "incremental indexing" --json
context-autos learn read \
  --ref "<cs1-reference>" --json
context-autos learn expand \
  --ref "<cs1-reference>" --relation neighbors --json
```

`learn search` matches literal, case-sensitive text. Omit `--query` to browse. These reads do not load models. BM25 exposes indexed terms, BGE-M3 returns vector metadata by default, and SAG2 scores describe one query. Request `--include-vectors` only when full vector values are necessary. Verify claims against the original document.
