export type CollectionRarity = 'common' | 'uncommon' | 'rare' | 'veryRare';

const COMMON_CODES = new Set([
  'pet-01', 'hdpe-02', 'ldpe-04', 'pp-05',
  'alu-41', 'pap-20', 'pap-21', 'pap-22', 'pap-23', 'mobius-00',
]);

const UNCOMMON_CODES = new Set([
  'ps-06', 'other-07', 'fe-40', 'comp-84',
  'gl-70', 'gl-71', 'gl-72', 'gl-73', 'gl-74', 'gl-75', 'gl-76', 'gl-77', 'gl-78', 'gl-79'
]);
const RARE_CODES = new Set([
  'pvc-03', 'tex-60', 'tex-61', 'for-50', 'for-51',
  'comp-80', 'comp-81', 'comp-82', 'comp-83', 'comp-85', 'comp-87'
]);
const VERY_RARE_CODES = new Set(['abs', 'pa', 'comp-90', 'comp-91', 'comp-92']);

export const COLLECTION_RARITY_DETAILS: Record<CollectionRarity, {
  label: string;
  cardClass: string;
  badgeClass: string;
}> = {
  common: {
    label: 'Phổ biến',
    cardClass: 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white',
    badgeClass: 'bg-emerald-100 text-emerald-800'
  },
  uncommon: {
    label: 'Ít gặp',
    cardClass: 'border-sky-200 bg-gradient-to-br from-sky-50 via-white to-white',
    badgeClass: 'bg-sky-100 text-sky-800'
  },
  rare: {
    label: 'Hiếm',
    cardClass: 'border-violet-300 bg-gradient-to-br from-violet-100 via-white to-white',
    badgeClass: 'bg-violet-100 text-violet-800'
  },
  veryRare: {
    label: 'Rất hiếm',
    cardClass: 'border-amber-300 bg-gradient-to-br from-amber-100 via-white to-white ring-1 ring-amber-200/70',
    badgeClass: 'bg-amber-100 text-amber-900'
  }
};

/**
 * Approximate collectible tiers based on how often these marks tend to appear
 * on everyday consumer packaging; local markets and product types can differ.
 */
export function getCollectionRarity(codeId: string): CollectionRarity {
  if (VERY_RARE_CODES.has(codeId)) return 'veryRare';
  if (RARE_CODES.has(codeId)) return 'rare';
  if (UNCOMMON_CODES.has(codeId)) return 'uncommon';
  if (COMMON_CODES.has(codeId)) return 'common';
  return 'uncommon';
}
