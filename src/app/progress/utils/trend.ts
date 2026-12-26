/** How the last 30 days are, compared with the 30 before. */
export function trendText({
  recent,
  previous,
}: {
  recent: number | null;
  previous: number | null;
}): string {
  if (recent === null || previous === null) return '';
  const change = Math.round(recent - previous);
  if (!change) return 'Igual que el mes anterior';
  const points = Math.abs(change) === 1 ? 'punt' : 'punts';
  return change > 0
    ? `▲ ${change} ${points} més que el mes anterior`
    : `▼ ${-change} ${points} menys que el mes anterior`;
}
