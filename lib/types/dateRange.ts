export type DatePreset =
  | 'current-month'
  | 'last-month'
  | 'last-3-months'
  | 'this-week'
  | 'last-week'
  | 'this-quarter'
  | 'last-quarter'
  | 'this-year'
  | 'last-year'
  | 'custom';

export interface DateRange {
  startDate: Date;
  endDate: Date;
  preset: DatePreset;
}
