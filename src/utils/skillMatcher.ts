const SKILL_ALIASES: Record<string, string[]> = {
  'react.js': ['react', 'react.js', 'reactjs'],
  react: ['react', 'react.js', 'reactjs'],
  'express.js': ['express', 'express.js', 'expressjs'],
  express: ['express', 'express.js', 'expressjs'],
  'node.js': ['node', 'node.js', 'nodejs'],
  'restful apis': ['rest apis', 'restful apis', 'rest api'],
  'rest apis': ['rest apis', 'restful apis', 'rest api'],
  'multi-screen navigation': ['navigation flows', 'multi-screen navigation'],
  'navigation flows': ['navigation flows', 'multi-screen navigation'],
  'responsive mobile ui': ['responsive ui', 'responsive mobile ui'],
  'responsive ui': ['responsive ui', 'responsive mobile ui'],
  javascript: ['javascript', 'js'],
  typescript: ['typescript', 'ts'],
  'tailwind css': ['tailwind css', 'tailwind'],
  html5: ['html5', 'html'],
  css3: ['css3', 'css'],
  sql: ['sql', 'postgresql'],
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function skillMatches(selectedSkill: string, candidateSkill: string): boolean {
  const a = normalize(selectedSkill);
  const b = normalize(candidateSkill);
  if (a === b) return true;

  const aliasesA = SKILL_ALIASES[a];
  if (aliasesA && aliasesA.includes(b)) return true;

  const aliasesB = SKILL_ALIASES[b];
  if (aliasesB && aliasesB.includes(a)) return true;

  return false;
}

export function listMatchesSkill(selectedSkill: string | null, items: string[]): boolean {
  if (!selectedSkill) return false;
  return items.some((item) => skillMatches(selectedSkill, item));
}
