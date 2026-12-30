# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# Sonnet does the work. Opus answers through the `advisor` tool, which also takes the cross-judge's job.
# `inherit-parent`: the role runs on the session's model (omit `model`, spawn `general-purpose`). It never judges.
# defaults: 3
# budget: medium (high)
feature, refactoring: sonnet medium
bug-fix: sonnet medium
perf-issue: sonnet medium
hillclimb: sonnet medium
judgment and prose: sonnet medium
arena runners: sonnet medium, sonnet medium
arena cross-judge pool: inherit-parent
swarm workers: sonnet medium
interrogate reviewers: sonnet medium, sonnet medium
