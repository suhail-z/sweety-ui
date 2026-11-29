export const LOW_BELOW = 70;
export const HIGH_ABOVE = 180;

export const readingSlots = [
  { value: 'MORNING_FASTING', label: 'Morning fasting' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast' },
  { value: 'AFTER_LUNCH', label: 'After lunch' },
  { value: 'AFTER_DINNER', label: 'After dinner' },
] as const;

export type ReadingSlot = typeof readingSlots[number]['value'];
