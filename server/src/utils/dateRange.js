/**
 * Returns start/end UTC Date bounds for "today" (or a given YYYY-MM-DD)
 * in the specified IANA timezone (default Asia/Kolkata).
 */
export function getDayBoundsInTimezone(dateStr, timeZone = 'Asia/Kolkata') {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const targetDateStr = dateStr || formatter.format(new Date());
  const [year, month, day] = targetDateStr.split('-').map(Number);

  // Compute timezone offset at noon UTC on that day
  const approxUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tzParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(approxUtc);

  const offsetPart = tzParts.find((p) => p.type === 'timeZoneName')?.value || 'GMT+0';
  const match = offsetPart.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  let offsetMinutes = 0;
  if (match) {
    const sign = match[1] === '+' ? 1 : -1;
    const hours = Number(match[2]);
    const mins = Number(match[3] || 0);
    offsetMinutes = sign * (hours * 60 + mins);
  }

  const startUtcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) - offsetMinutes * 60_000;
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000 - 1;

  return {
    date: targetDateStr,
    start: new Date(startUtcMs),
    end: new Date(endUtcMs),
  };
}
