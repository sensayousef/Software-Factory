// PreToolUse hook (Agent): Explore, Plan and agents whose own file names a model ignore
// CLAUDE_CODE_SUBAGENT_MODEL. Start those on Sonnet unless the call names a model.
import { readFileSync } from 'node:fs';

// These follow the setting by themselves (a fork always keeps its parent's model).
const FOLLOWS_SETTING = new Set([undefined, 'general-purpose', 'claude', 'fork']);
const MODEL = 'sonnet'; // the Agent tool accepts family names only, not a full model ID

function readCall() {
  try {
    return JSON.parse(readFileSync(0, 'utf8')).tool_input || {};
  } catch {
    return {}; // an unreadable call is not this hook's to judge
  }
}

const call = readCall();
if (!call.model && !FOLLOWS_SETTING.has(call.subagent_type)) {
  const updatedInput = { ...call, model: MODEL };
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', updatedInput } }));
}
