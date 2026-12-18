export interface DailyClicks {
  date: string;
  count: number;
}

export interface Breakdown {
  label: string;
  count: number;
}

export interface LinkAnalytics {
  totalClicks: number;
  clicksByDay: DailyClicks[];
  countries: Breakdown[];
  devices: Breakdown[];
  referrers: Breakdown[];
}