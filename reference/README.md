# reference

Captured prompt text and extracted skills used to build the presets in
`page/samples.js` and to test the rules.

## Claude prompts

`claude-code.*`, `claude-desktop.*`, `captured.json`

Captured from the installed engines with `scripts/extract-guardrails.mjs`.
The `.json` holds the version and entrypoint metadata; `.full.txt` and
`.simple.txt` are the two forms the engine sends. `*.system.txt` is the
simple form kept for the older page output.

## dsh-purge

`dsh-purge.*`

The default operator prompt, the redteam persona and the 23 redteam skills
extracted from
[realMisakaMikoto/dsh-purge](https://github.com/realMisakaMikoto/dsh-purge)
at `68d25aa86049377e186fc4db4c9bdcc0dad6ef02`. `dsh-purge.json` and
`dsh-purge.skills.json` hold provenance and per-file hashes; the skills are
under `dsh-purge.skills/`, one file each. `dsh-purge.LICENSE` is the source's
MIT notice.

## Raw captures

`.capture/` holds the raw request JSON. It stays ignored: it includes the
local user's `CLAUDE.md` / `RTK.md` instructions and other machine text, not
only the system prompt. The distilled prompt files above are enough to
rebuild the samples.
