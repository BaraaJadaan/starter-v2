import type { ReferenceData } from '@app/api-client';

export type { ReferenceData, ReferenceItem } from '@app/api-client';

export const referenceData: ReferenceData = {
  categories: [
    { id: 'category-1', name: 'إلكترونيات' },
    { id: 'category-2', name: 'قرطاسية' },
    { id: 'category-3', name: 'أثاث' },
  ],
  regions: [
    { id: 'region-1', name: 'المنطقة الوسطى' },
    { id: 'region-2', name: 'المنطقة الغربية' },
    { id: 'region-3', name: 'المنطقة الشرقية' },
  ],
};
