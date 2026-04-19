/**
 * Best-effort parse for workflow JSON shown in the editor.
 * Invalid JSON → empty triggers/steps (does not affect save validation elsewhere).
 */
export type ParsedWorkflow = {
  triggers: unknown[];
  steps: unknown[];
};

export function parseWorkflow(jsonText: string): ParsedWorkflow {
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return { triggers: [], steps: [] };
    }
    const o = parsed as Record<string, unknown>;
    const triggers = Array.isArray(o.triggers) ? o.triggers : [];
    const steps = Array.isArray(o.steps) ? o.steps : [];
    return { triggers, steps };
  } catch {
    return { triggers: [], steps: [] };
  }
}
