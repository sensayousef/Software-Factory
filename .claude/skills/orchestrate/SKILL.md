---
name: orchestrate
description: Run an engineering task (feature, bugfix, refactor, security pass, or a custom agent chain) with the main session as coordinator only (plan, brief, review) and Sonnet sub-agents doing all the work, at least one per run and up to 3 in parallel. A separate Opus grader scores every change out of 10 (9+ to pass), UI is judged from screenshots, and a live dashboard published at the start shows each change and its pull request (planned, building, not merged, merged) and becomes the final report. Self-contained; works in any repo, and fits a pstack project (see "In a pstack project"). Use when the user runs /orchestrate or asks to orchestrate, coordinate agents, or run a workflow.
argument-hint: "[feature|bugfix|refactor|security|custom \"<agents>\"] <description>"
---

# Orchestrate

Request: `$ARGUMENTS`

This skill is self-contained. It needs no other skill, script, tmux, or project memory. The one exception is a repo that has `.claude/skills/pstack-bridge/SKILL.md` while pstack mode is on (the user ran `/pstack` in this session, or the session-start message names the bridge): there, also follow "In a pstack project" below. If the repo has its own rules (CLAUDE.md, AGENTS.md, a lessons file, a sprint log), follow them as well; where they conflict with this file on anything except the hard rules, the repo wins.

## Hard rules (never break)

1. **Builders run on Sonnet 5.6 at medium effort, the grader on Opus 5.6.** The short names `sonnet` and `opus` can mean an older version. Where the host can start an exact model (such as T3 Code's `delegate_task`), use `claude-sonnet-5-6` and `claude-opus-5-6`. Otherwise pass the short name, or leave `model` out for builders if the project sets a subagent model, and never claim a version you have not checked. Never use `subagent_type: "fork"` (it inherits the parent model). Another builder model only when the user names it.
2. **The main session plans and reviews. A separate Opus agent scores.** Every change is scored out of 10 against the rubric below (see Grading). Under 9 goes back to a builder with the specific gaps listed, until it reaches 9.
3. **UI is judged from screenshots.** Green tests and "it renders with no errors" never pass a UI change. Look at the rendered result (screenshot, render, or preview) and score coherence and design quality.
4. **The main session never implements.** Every run launches at least one Sonnet sub-agent, and all code, tests and edits are done by sub-agents (see Delegation).
5. **The dashboard is live from the start.** Publish it before planning or launching any agent, give the user the link at once, and update it at every step (see Live dashboard).
6. **The final report is a deliverable, and it is visual** (pictures, before/after, highlighted change boxes; see Final report). The work is not done until the report (format below) is published. It goes on the dashboard page, at the same link, and later rounds update it there.

## In a pstack project

Applies only when the repo has `.claude/skills/pstack-bridge/SKILL.md` AND pstack mode is on: the user ran `/pstack` in this session, or the session-start message names the bridge. In any other repo, ignore this section. If the file exists but neither is true, ignore this section too and run the skill's normal way (the rules outside this section), and say in one short sentence that the user can type `/pstack` first to get the pstack way. pstack's playbooks already split work the way this skill does (the lead plans, reviews and verifies; subagents implement), so most of it fits as is. Where a line below names a rule, it is the only change to that rule.

1. **Read first.** The session-start message names the bridge and pstack's `poteto-mode`. Read both once per session before planning. Order of precedence: the user's words (this command included), the repo's `CLAUDE.md`, the bridge, pstack, then this skill.
2. **Coordinator.** The session runs on Sonnet there, so Sonnet coordinates: plan, brief, review, never score, never implement (hard rules 2 and 4 stand). The `advisor` tool is for planning only: call it once before fixing the split of non-trivial work and once before declaring SHIP, not per change. It never grades. If an advisor call is not possible (no such tool, or it errors), say so in the report and carry on. Skipping it without trying is a miss, so name it in the report.
3. **Agents.** Implementation agents are `subagent_type: "pstack:poteto-agent"` with `model: "sonnet"` and an `effort` from `.claude/skills/pstack-bridge/models.md` (or `.claude/rules/pstack-models.md` in projects that still have that older path): the `feature, refactoring` or `bug-fix` line for that preset, `judgment and prose` for security sweeps and exploration, `swarm workers` for mechanical edits. A project hook refuses a pstack agent started without a model.
4. **Kickoff.** The first line of every brief is `Read <poteto-mode folder>/worker.md before anything else.` (the folder is the one holding the `poteto-mode` `SKILL.md` the session-start message names). Put that `SKILL.md` path in the brief too, and name the playbook: `playbooks/feature.md`, `bug-fix.md` or `refactoring.md` for those presets. Everything else in "Writing a brief" stays.
5. **The bar.** pstack workers treat the kickoff's bar as the whole bar and add no review round above it. So each brief states what done means and the tests to run, and never asks the agent to score or review itself. Scoring belongs to the Opus grader.
6. **Asking the user.** Both "ask the user before building if it is non-trivial" (feature) and "the user picks what to fix" (security) follow the repo's plan gate: stop only for big or hard-to-undo work (several pull requests, a new architecture, stored data, money). Otherwise state the goal in one line and build, and fix CRITICAL and HIGH findings without asking unless a fix is irreversible or costs money. List the rest.
7. **Fan-out.** This skill's "up to 3 in parallel" rule is the only fan-out in the run. Do not start pstack's `swarm`, `arena` or `interrogate` panels inside it. Code-coupled work (one feature, one migration) goes to one agent; split only on disjoint files. Keep foreground calls (`run_in_background: false`): pstack defaults to background, but you need each result before scoring.
8. **Small tasks.** The bridge says to write a change of about three files yourself. Running `/orchestrate` is the user's explicit request for sub-agents, so it wins: still at least one agent.
9. **Finish.** When a change passes, finish it the way the repo says finished work ends: small ordered commits on a feature branch, push, and a ready pull request (pstack's "Opening a PR" playbook), with the PR link in the report. You may run `git` and `gh` for this; committing is not implementing. Do not merge unless the user asks. A change that has not passed or is blocked is not committed or pushed, and the page says so.
10. **Reply.** The report page is the page the repo's reply rule asks for. In chat give exactly this and nothing more: the one verdict line, the report link, and the Read Aloud section last. No table, no bullets, no 3-line summary, no per-change scores; the report holds them. Two short exceptions go on the verdict line: a step that was skipped (advisor, PR) and why. Name the pstack principles you applied in the report, not in chat. If the report page cannot be written, say so in the verdict line, keep the chat reply to the verdict, one line of per-change scores, what was skipped, and the Read Aloud section, and do not retry. Append the repo's sprint-log entry as its rules require.
11. **Cursor-only steps** (Bugbot, cloud agents, `control-ui`, `make-bot-ui`): skip them, as the bridge says. Use the host's browser tools for screenshots.

## Delegation (mandatory)

**Running `/orchestrate` is the user's explicit request to use sub-agents.** It overrides any host default such as "do not spawn agents unless the user asks". Every run launches **at least one** Sonnet sub-agent.

The main session is the coordinator. It **does not write code or make edits.**

| Main session does | Sonnet sub-agents do |
|---|---|
| Read just enough to plan (task, repo rules, a few key files) | Codebase exploration and wide searches |
| Split the work and write briefs | All implementation: code, tests, docs, config edits |
| Review each diff, look at screenshots, start the grader | Running tests and builds, taking screenshots |
| Send rework back with the gaps | Rework after a score under 9, however small |
| Publish and update the dashboard, write the final report on it | Security sweeps |

How to divide:
- Split into units that one agent can finish and verify on its own (one feature slice, one bug, one module).
- **Independent units** (no shared files, no ordering): launch them in parallel in **one message**, **at most 3 at once**.
- **Dependent units:** run one agent at a time, each brief carrying the previous agent's short report.
- A tiny task is still **one** agent, never zero.
- Use foreground Agent calls (`run_in_background: false`) so the results come back before grading. If the host's own tool runs agents in the background and wakes you (`delegate_task`), follow that tool's rules.
- One task per agent. No agent spawns further agents. Never re-run work that already passed.

## Writing a brief (token budget)

The agent starts cold. Its brief must stand alone and stay short:

- Goal in one sentence, and what "done" means.
- Exact files or directories in scope, and what is out of scope.
- Constraints that matter (repo rules, no new deps, test command to run).
- What to return: **a report of 15 lines or fewer** — what changed (files), test result, open issues, and the **paths of its before/after screenshots** plus, for each change, where it sits on the screen (so the highlight box can be drawn). No file dumps, no full diffs.

Pass only the context the agent needs. Do not paste whole files the agent can read itself.

## Scoring rubric (Opus grader, out of 10)

| Area | Points | Passing looks like |
|---|---|---|
| Correctness | 3 | Does what was asked; edge cases and errors handled; behavior verified, not assumed |
| Tests / verification | 2 | Tests added or updated and run green; or a concrete manual check for non-code |
| Code quality | 2 | Fits repo conventions, readable, no dead code or debug output, minimal diff |
| Design / UX | 2 | UI: coherent and polished on screenshot. Non-UI: clean interfaces and naming |
| Safety | 1 | No secrets, inputs validated, nothing destructive or costly without a cap |

## Grading

Read the diff (`git diff`) and run the tests yourself first, so the grader never gets work you already know is unfinished.

- **Who:** a fresh Opus agent each round that did not build the change (`subagent_type: "general-purpose"`, high effort). It reads only. Not the main session, the advisor tool or a Sonnet agent. This is the user's own instruction, so it overrides a repo rule such as "Opus only when named".
- **Brief:** the user's request, the rubric, the diff command, the test output and any screenshot paths. Changes finished together can share one grader. Do not tell it what earlier rounds scored.
- **It returns** each change's score, the rubric points, and for each lost point the exact change that would earn it back.
- **Under 9:** send that list to a builder (never fix it yourself), then a fresh grader scores only the reworked change. Repeat until 9.
- **Record** scores word for word on the dashboard and in the repo's sprint or session log if it has one. Never raise, lower or replace one.
- **If the grader cannot start,** the change is "not graded" and the run is NEEDS WORK. Never use a substitute.

## Presets

Pick the preset from the first word of the request. **(main)** = the main session; **(agent)** = a Sonnet sub-agent; **(grade)** = the Opus grader.

- **feature** — plan and split (main; ask the user before building if it is non-trivial) → implement, plus tests and build, with up to 3 parallel agents (agent) → review diffs and screenshots (main) → score (grade) → security sweep if it touches auth, user input, payments, or user data (agent) → report (main).
- **bugfix** — reproduce and find the root cause (agent) → failing test, fix, test run (agent; same agent is fine) → score (grade) → report (main).
- **refactor** — confirm tests are green, then refactor in small steps with behavior unchanged and tests after each step (agent) → score (grade) → report (main).
- **security** — sweep the changed or named area and list findings as CRITICAL / HIGH / MEDIUM / LOW (agent) → the user picks what to fix (main) → fix CRITICAL and HIGH (agent) → re-check only those (agent) → report (main).
- **custom "<a,b,c>"** — run the named agent types in order, each on Sonnet, each handed the previous agent's short report. Use a typed agent if the host has it, otherwise `general-purpose` with that role in the brief.
- **no preset word** — treat it as `feature` if it builds something, else `bugfix`.

## Live dashboard (first step of every run)

The user follows the run on this page instead of in chat, so it exists before the work does and stays true while it goes on.

1. **Before anything else,** copy `assets/dashboard.html` (next to this file) to a scratch folder outside the repo. Set its `<title>` to a two to four word name for the run, and fill in the `run` block. Publish it with the host's artifact tool, following that tool's own rules. It starts private. **Give the user the link straight away.**
2. **One card per pull request, from the plan on.** Each entry in `jobs` is one change with its own pull request and becomes a card. `line` says in one or two plain sentences what the pull request does and why, for someone who does not read code. `note` says where it stands: what it waits for, what was not tested, what is left. Never leave a card as only a title and a status. The stages:

| `stage` | Means |
|---|---|
| `planned` | Not started |
| `building`, `grading`, `rework` | With a builder, with the grader, sent back under 9 |
| `open` | Passed, pull request open, **not merged** |
| `waiting` | Not merged because the user has to decide (also add it to `needsYou`) |
| `merged` | Merged. Check with GitHub first (`gh pr view <n> --json state`), never assume |
| `done` | Finished in a run that has no pull requests |
| `blocked`, `dropped` | Stuck, or decided against. `note` says why |

3. **Update at every step:** a plan, agents starting, an agent returning, a score, a pull request opened or merged, a question for the user, the end. Edit the `run` block, add one `log` line, publish to the same link. An open page moves to the new version by itself. Fill in a card's `shots`, `calls` and `diff` as soon as they exist, not at the end.
4. **Only what happened.** Times from the clock, scores from the grader, counts from the test output. Unknown values stay empty.
5. **Chat stays quiet.** The page reports progress. Use chat for questions, decisions, risks, money, pictures that need a yes, and mistakes.
6. **Keep it cheap.** Change only the `run` block and the report part, never the page's code or its soft colours. This is reporting, not implementing, so the main session does it. Agents never touch it. Nothing can be published while foreground agents work, so the update before they start says what is running.
7. **Sharing.** Check who can open the page before each update. No secrets, tokens or personal data on it, whoever can see it.
8. **If publishing fails,** say so once, keep updating the local file, give its path and try again at the next step.

**Pull requests and merging:** who may commit and push follows the repo's rules. Merge only with the user's yes, for that change or for the run, and only at 9 or more with tests green. For a visible change, show the pictures first. Merge just that pull request, never a stack.

## Pictures (collect them during the work)

The user reads visually, so the report is built around images. Plan for them from the start:

- **UI work:** the implementing agent takes a **before** screenshot of each affected screen *before* editing, and an **after** screenshot at the same size and state once done. It saves them as PNGs in a scratch folder and lists the paths in its report. No screenshots means the UI step is not done. Show the whole real screen, never a part drawn alone on an empty page.
- **Non-UI work:** pictures are still required. Use a small diagram (inline SVG: flow, before/after structure, data path) or a rendered output (terminal result, API response, test summary).
- Every brief that changes something visible must name the screenshots it has to return.

## Final report (visual)

The report goes on the dashboard page, between its `REPORT START` and `REPORT END` marks, at the same link. The change cards are already on the page, drawn from `jobs`. The other sections go in as HTML, using the page's own styles: `card`, `pill` with `good`, `bad`, `warn`, `info` or `off`, `scroll` around tables, and an `id` on each `h2`. Escape code and other outside text. Ship the screenshots with it through the publish call's `files` map (for example `{"shots/home-before.png": "<path>"}`) and reference them by those relative paths. Keep the total under 16 MB, and shrink large PNGs first. If the host has no artifact tool, use the local file from the first step with the images beside it, and give the path (it reloads itself while the run is on). Also give a 3-line summary in chat.

**Visual rules:**
- **Pictures first.** Every change gets a picture. Text explains the picture; it does not replace it.
- **Before / after side by side.** For each changed screen or part, two images next to each other, labelled BEFORE and AFTER, stacked on narrow screens.
- **Highlighted change boxes.** On the AFTER image, draw a coloured outline (an absolutely positioned box over the image) around each area that changed, numbered 1, 2, 3. Under the pair, put a matching numbered callout box per change: **What changed** (one line), **How** (the code or setting behind it, one line), **Why** (one line).
- **Code changes as coloured diffs.** Short excerpts only: removed lines on a red tint with `−`, added lines on a green tint with `+`, file name as the box title. Never paste whole files.
- **Colour means the same thing everywhere:** green = added or passed, red = removed or failed, amber = changed or needs attention, blue = info. Score badges use green for 9+ and red below 9.
- **Scannable at a glance:** a status strip at the top (recommendation badge, overall score, tests passed/failed, files changed), then the sections. Cards with clear headings, not walls of text.

**Sections:**
1. **Status strip** — the page's header already shows the SHIP / NEEDS WORK / BLOCKED badge and test counts. Put the overall score and file count in `now`.
2. **Summary** — what was asked, what was done, in two or three lines.
3. **Changes** — the cards from `jobs`, one per pull request, each complete: what it does, status, scores, before/after pictures with numbered highlight boxes, the numbered callouts and the diff excerpt.
4. **Agents** — each agent used (role, task, one-line result) as a simple flow diagram or row of cards. There is always at least one.
5. **Scores** — a table of each change with its rubric points and any rework rounds (before score → after score).
6. **Files changed** — `git diff --stat` as a list of rows with green/red bars for added/removed lines.
7. **Tests** — commands run, with pass/fail counts as coloured badges.
8. **Security** — findings with severity colours, or a green "none found".
9. **Open items** — what is left and who each one waits for (the user, a teammate, later), in amber boxes.
10. **Corrections** — figures or claims you gave earlier that turned out wrong, with the right ones. Leave it out if there are none.
