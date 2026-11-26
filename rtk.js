// Rewrites shell commands to their rtk (token-optimized) equivalents.
// Single source of truth: `rtk hook opencode` — it outputs {} when a rewrite
// would change what OpenCode's own permission rules decide.
import { execFileSync } from "node:child_process";

export const RtkPlugin = async () => ({
  "tool.execute.before": async (input, output) => {
    if (input.tool !== "bash" && input.tool !== "shell") return;
    const command = output.args?.command;
    if (!command || command.includes("rtk")) return;
    try {
      const out = execFileSync("rtk", ["hook", "opencode", command], {
        encoding: "utf8",
        timeout: 2000,
      }).trim();
      const parsed = JSON.parse(out || "{}");
      if (parsed.command && parsed.command !== command) {
        output.args.command = parsed.command;
      }
    } catch {
      // rtk unavailable or no rewrite — leave command untouched
    }
  },
});

export default RtkPlugin;
