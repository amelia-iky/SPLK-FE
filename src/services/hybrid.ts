import { ApiError } from './api';

type SortableItem = {
  id: number;
  created_at?: string | null;
  updated_at?: string | null;
};

export function sortNewestFirst<T extends SortableItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const timeA = a.updated_at || a.created_at;
    const timeB = b.updated_at || b.created_at;
    if (timeA && timeB) {
      const diff = new Date(timeB).getTime() - new Date(timeA).getTime();
      if (!Number.isNaN(diff) && diff !== 0) return diff;
    }
    return b.id - a.id;
  });
}

export function mergeWithDummy<T extends SortableItem>(
  beItems: T[],
  dummyItems: T[],
  offset = 10000,
): T[] {
  const sortedBe = sortNewestFirst(beItems);
  const isolatedDummy = dummyItems.map((item) => ({
    ...item,
    id: -(offset + Math.abs(item.id)),
  }));
  return [...sortedBe, ...isolatedDummy];
}

export function assertRealId(id: number): void {
  if (id < 0) {
    throw new ApiError(
      400,
      'DUMMY_ITEM',
      'Data dummy hanya untuk tampilan pelengkap dan tidak dapat diubah atau dihapus di server.',
    );
  }
}
