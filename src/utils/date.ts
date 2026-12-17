export function formatMonthYear(dateString: string, month: 'long' | 'short' = 'long'): string {
  if (!dateString) return '';
  
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month,
  }).format(date);
}

// '2026-12-02T03:54' -> '2 December 2026, 03:54'. A string with no zone parses as local time, so the clock time shows unchanged.
export function formatDateTime(dateString: string): string {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return dateString;
  }

  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
  return `${day}, ${time}`;
}
