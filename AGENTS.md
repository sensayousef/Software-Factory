# AGENTS.md

For any AI coding assistant working in this repo. Read [CLAUDE.md](CLAUDE.md): it holds the rules for every assistant, not only Claude. This file adds only what other tools need.

- **Sprint log:** Claude Code's hooks check it. Other tools add the entry by hand.
- **Skills** are in `.claude/skills/` (setup: [docs/skills.md](docs/skills.md)). `node scripts/skills/select.mjs --agent codex,cursor --install` copies them to the folder those tools read.
- **Models:** the Sonnet and Opus settings apply to Claude Code only.
- **pstack mode** is optional and uses more tokens. In Claude Code, type `/pstack`. In Cursor, run `/add-plugin pstack`, then `/setup-pstack`; that installs the current version, not the reviewed commit. Others, such as Codex, follow the house rules in [the bridge skill](.claude/skills/pstack-bridge/SKILL.md).

## Read Aloud
End every reply to the user, questions and plans included, with a section headed exactly `## 🔊 Read Aloud`. It goes into a text-to-speech tool, so write plain spoken prose: no bullets, symbols, code, emoji or file paths, and names the way you would say them ("the App dot tsx file", "sprint seven"). It stands on its own: what was asked, what changed and why, what was checked, what is still open.
