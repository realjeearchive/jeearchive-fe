export const formatDate = (
  d: string | Date,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
) => new Date(d).toLocaleDateString("en-IN", opts);
