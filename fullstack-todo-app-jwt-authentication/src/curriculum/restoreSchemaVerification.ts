export type CheckDefinition = { name: string; definition: string; canonicalDefinition: string };

// Use PostgreSQL's own deparser for CHECK expressions. Never strip parentheses or
// rewrite operators ourselves: that could change AND/OR precedence or arithmetic.
export function canonicalizeDumpChecks(dump: string, checks: CheckDefinition[]): string {
  let result = dump;
  for (const check of checks) {
    const simple = `CONSTRAINT ${check.name} ${check.definition}`;
    const quoted = `CONSTRAINT "${check.name.replace(/"/g, '""')}" ${check.definition}`;
    const exact = result.includes(simple) ? simple : quoted;
    if (!result.includes(exact)) throw new Error(`CHECK definition missing from schema dump: ${check.name}`);
    const prefix = exact.slice(0, exact.length - check.definition.length);
    result = result.split(exact).join(prefix + check.canonicalDefinition);
  }
  return result;
}
