import { canonicalizeDumpChecks } from '../curriculum/restoreSchemaVerification';

describe('restore schema CHECK comparison', () => {
  const original = 'CHECK ((((a >= 1) AND (a <= 11)) AND ((b >= 0) AND (b <= 10))))';
  const restored = 'CHECK (((a >= 1) AND (a <= 11) AND ((b >= 0) AND (b <= 10))))';
  const pretty = 'CHECK (a >= 1 AND a <= 11 AND b >= 0 AND b <= 10)';
  const dump = (definition: string) => `CREATE TABLE public.example (\n    a integer,\n    b integer,\n    CONSTRAINT example_check ${definition}\n);\n`;
  const normalize = (definition: string, canonicalDefinition: string) => canonicalizeDumpChecks(dump(definition),
    [{ name: 'example_check', definition, canonicalDefinition }]);

  it('compares PostgreSQL-deparsed definitions while preserving all other schema text', () => {
    expect(normalize(original, pretty)).toBe(normalize(restored, pretty));
    expect(normalize(original, pretty)).toContain('a integer');
  });

  it.each([pretty.replace('<= 11', '<= 12'), pretty.replace('AND', 'OR')])('rejects a changed constraint: %s', changed => {
    expect(normalize(original, pretty)).not.toBe(normalize(changed, changed));
  });

  it('does not hide unrelated schema changes or missing constraints', () => {
    const checks = [{ name: 'example_check', definition: original, canonicalDefinition: pretty }];
    expect(canonicalizeDumpChecks(dump(original).replace('a integer', 'a bigint'), checks)).not.toBe(normalize(original, pretty));
    expect(() => canonicalizeDumpChecks('CREATE TABLE public.example (a integer);', checks)).toThrow('missing');
  });
});
