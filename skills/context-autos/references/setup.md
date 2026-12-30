# Set up this machine

Start with a read-only check. Make changes only at the local user's request.

```bash
context-autos setup status --json
```

1. **Confirm the target.** Check `targetPath`, `workspace`, `storage`, and `next` before writing.
2. **Initialize if needed.** Run `setup init --json`. If the standalone runtime needs Python dependencies, use `setup init --sync --json` instead. This can download packages. Skip `--sync` for the desktop runtime or an explicitly configured interpreter.
3. **Choose search capabilities.** BM25 needs no model download. For model recommendations, run `setup models --json` and review the returned `plans`. Follow the configuration workflow below to download models, adjust individual settings, or configure AI Partner.
4. **Verify readiness.** Repeat `setup status --json`. Check that `runtime.learnReady`, `storage.dataInitialized`, and `storage.learnInitialized` are all `true`. Report any remaining gaps separately. Only claim a successful import, model run, or sign-in if it was tested.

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
