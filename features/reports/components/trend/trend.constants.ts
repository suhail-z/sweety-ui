import type { ReadingSlot } from '../../../glucose.constants';

export type TrendView = 'average' | 'slot';

export const slotStyles: Record<ReadingSlot, { color: string; dash?: string }> = {
  MORNING_FASTING: { color: 'var(--chart-fasting)' },
  AFTER_BREAKFAST: { color: 'var(--chart-breakfast)' },
  AFTER_LUNCH: { color: 'var(--chart-lunch)', dash: '4 3' },
  AFTER_DINNER: { color: 'var(--chart-dinner)', dash: '2 2' },
};
