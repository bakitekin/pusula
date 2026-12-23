const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * tr-TR style order time: "Bugün 14:32" or "23 Ara 14:32". Built by hand so it
 * doesn't depend on the JS engine's Intl data.
 */
export const formatOrderTime = (at: number, now = Date.now()) => {
  const d = new Date(at);
  const today = new Date(now);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const sameDay =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  return sameDay ? `Bugün ${time}` : `${d.getDate()} ${MONTHS[d.getMonth()]} ${time}`;
};
