export type DatePreset = 'current-month' | 'last-30-days' | 'last-3-months' | 'custom';

export interface DateRange {
  startDate: Date;
  endDate: Date;
  preset: DatePreset;
}
