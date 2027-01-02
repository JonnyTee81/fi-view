export function validatePgTapOutput(output) {
  const lines = String(output).split(/\r?\n/).map((line) => line.trim());
  const failures = lines.filter((line) => /^not ok\b/i.test(line));
  const plan = lines.find((line) => /^\d+\.\.\d+(?:\s|$)/.test(line));
  if (failures.length) throw new Error(`pgTAP reported failed assertions: ${failures.join(' | ')}`);
  if (!plan) throw new Error('pgTAP did not emit a final plan');
  return plan;
}
