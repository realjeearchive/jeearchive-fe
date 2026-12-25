export const MAIN_YEARS: string[] = [
  "2026", "2025", "2024", "2023", "2022", "2021", "2020",
  "2019", "2018", "2017", "2016", "2015", "2014", "2013"
];

// Total PYQ questions per subject, shown as "solved / total" on the dashboard
// progress cards. Used when the backend doesn't send `totalQuestions` (it
// currently doesn't, so these are what the live site shows).
export const PYQ_SUBJECT_TOTALS = { Physics: 5494, Chemistry: 5491, Mathematics: 5499 } as const;

export const ADV_YEARS: string[] = [
  "2026", "2025", "2024", "2023", "2022", "2021", "2020",
  "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012",
];
