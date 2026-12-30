# Collect agent records

Discover supported agents on this machine before choosing sources.

```bash
context-autos setup sources --json
```

Report installation evidence from `agents`, readable inputs from `availableImporterIds`, and ongoing collection settings from `autoCollect`. If the user only asked what is available, stop here.

Explain which records each importer reads. Collection covers **all projects** in the selected inputs. If no approved importer is readable, stop. Otherwise, preview only the approved IDs, separated by commas.

```bash
context-autos setup sources \
  --enable "<importer-ids>" --json
```

| Requested action | What to do with the preview | How to verify |
| --- | --- | --- |
| Import once | Pass the preview's `importArgs` array directly to the launcher. Stop if it is null or empty. Skip `--apply`. | Check the import status and document counts. |
| Enable ongoing collection | Review `planned` and `remoteIndexTargets`, then confirm the scope and repeat with `--apply --content-hash "<content_hash>"`. | Recheck `autoCollect`. Check actual runs after the workbench starts or restarts. |

Saving a schedule does not import records immediately. Active schedules retain existing importers. Resuming a paused schedule uses only the new selection. Indexing can send document fragments to a provider and incur charges.

## Continuous collection

Long-running commands require separate authorization. Pass only the approved sources and importer IDs. Project filters limit indexing, while ingestion covers the selected inputs.

```bash
context-autos data import --mode watch --quiet --source "<sources>" --importer "<importers>"
```

For continuous collection with keyword indexing, use `data listen --learner bm25 --quiet` with the same two filters. Other learners may call configured model providers. Stop with Ctrl+C.

## Prepare Codex App Server

Only perform this check when the user requests the App Server importer. Run it from the target project. The bound launcher supplies the project path automatically.

```bash
context-autos setup sources \
  --prepare codex_server_importer --check --json
```

If installation or project trust is required, have the user run the command interactively without `--check --json`. Local file importers need no App Server preparation.
