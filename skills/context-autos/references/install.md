# Installation and recovery

The standalone installer needs Node.js 24.x (24.15.0 or later), npm, and the system `tar`. For standalone search, prepare uv and Python 3.14. The desktop app supplies its own runtime.

## Install the CLI and Skill together

Get the [complete distribution](https://github.com/PerfectZQ/context-autos-cli). From the target project, replace `<distribution>` with the path to the extracted repository.

```bash
node "<distribution>/skills/context-autos/install.mjs" --project .
```

For a user-wide installation, replace `--project .` with `--skills-dir "<skills-root>"`. Supply the parent directory that holds the agent's skills. Back up any existing copy before replacing it.

With a working CLI, use `context-autos skill install --project .` directly. Open the **installed** `context-autos/SKILL.md` under the project's `.agents/skills` or the chosen skills root. Run its `setup status --json` command to verify the binding.

## Run a copied Skill

Keep the entire directory, including `scripts/`. A client that only copies files defers CLI installation until the first invocation. Replace the `context-autos` prefix in command examples with `node "<skill-dir>/scripts/context-autos.mjs"`. Use the directory containing the copied `SKILL.md` for `<skill-dir>`.

```bash
node "<skill-dir>/scripts/context-autos.mjs" setup status --json
```

The launcher honors an explicit `CONTEXT_AUTOS_CLI` first, then uses the bundled CLI. Without a bundle, it checks for a compatible CLI on `PATH`, a local source build, and a managed installation before downloading from the public GitHub repository.

The installer checks SHA-256 and installs locked dependencies under `~/.context.autos/cli`. It leaves the project's dependencies and global `PATH` unchanged. If verification fails, obtain a fresh complete distribution. Never bypass verification or substitute a similarly named npm package.

If a bound launcher fails, check the original user account, workspace, CLI, and configuration paths. Preserve the existing Skill and restore the missing path or rebind to the same workspace.
