import { parseSceneSpec } from './parseSceneSpec.ts';
import type { ParsedSceneSpec } from './types.ts';

const rawLevelModules = import.meta.glob('../../docs/levels/level_*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const parsedCache = new Map<number, ParsedSceneSpec>();

for (const [filePath, markdown] of Object.entries(rawLevelModules)) {
  const match = filePath.match(/level_(\d{3})_[^/]+\.md$/);
  if (!match) continue;
  const levelNum = Number(match[1]);
  parsedCache.set(levelNum, parseSceneSpec(markdown, filePath));
}

export function getLevelSpec(levelNum: number): ParsedSceneSpec | undefined {
  return parsedCache.get(levelNum);
}

export function getAllLoadedLevelNumbers(): number[] {
  return Array.from(parsedCache.keys()).sort((a, b) => a - b);
}
