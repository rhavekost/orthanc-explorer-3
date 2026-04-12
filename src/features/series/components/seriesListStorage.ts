const STORAGE_KEY_PREFIX = 'series-list-open';

export function getStorageKey(studyId: string): string {
  return `${STORAGE_KEY_PREFIX}:${studyId}`;
}

export function readOpenIds(studyId: string): Set<string> {
  try {
    const raw = sessionStorage.getItem(getStorageKey(studyId));
    return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set<string>();
  }
}

export function writeOpenIds(studyId: string, ids: Set<string>): void {
  try {
    sessionStorage.setItem(getStorageKey(studyId), JSON.stringify([...ids]));
  } catch {
    // sessionStorage may throw in private browsing — fail silently
  }
}
