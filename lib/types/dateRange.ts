export type DatePreset = 'current-month' | 'last-month' | 'last-3-months' | 'custom';

export interface DateRange {
  startDate: Date;
  endDate: Date;
  preset: DatePreset;
}
