export const itemStatuses = ['active', 'inactive', 'archived'] as const;

export type ItemStatus = (typeof itemStatuses)[number];
