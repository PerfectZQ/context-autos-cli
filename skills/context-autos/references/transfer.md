# Transfer data

Check the selected records, destination and authorized recipients. Full bundles can include shared source files with other sessions. Use absolute paths for inputs and outputs when launching from a different workspace.

```bash
context-autos data export --project "<project-id>" --dry-run
context-autos data export --project "<project-id>" --format bundle --output "<new-bundle>"
context-autos data merge --input "<bundle-a>" --input "<bundle-b>" --output "<new-bundle>"
context-autos data restore --input "<bundle>" --to markdown --output "<new-file.md>" --dry-run
```

Use `--format markdown` for a readable export. Remove `--dry-run` only after checking the preview and obtaining permission for the write. For native restore or `data sync`, check client directories and project mappings with `data help`, close affected clients, and preview with `--dry-run` first.

`data report` sends source files to the configured receiver. Check `ingestion.client.sourceRoots` before any upload. With `--collect`, source and importer filters restrict the collection step only.
