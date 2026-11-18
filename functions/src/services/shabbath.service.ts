export function isShabbath(): boolean {
  let parts = new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeStyle: 'long',
    timeZone: 'Asia/Jerusalem',
  })
    .formatToParts(new Date())
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, Object.create(null));

  const { weekday, hour } = parts;
  if (weekday === 'Friday') {
    return parseInt(hour) >= 6;
  }
  if (weekday === 'Saturday') {
    return parseInt(hour) <= 9;
  }
  return false;
}
