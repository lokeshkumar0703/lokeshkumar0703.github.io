import { useEffect, useState } from 'react';

function formatIstTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).format(date);
  } catch {
    const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
    const ist = new Date(utcMs + 5.5 * 3600000);
    return `${String(ist.getHours()).padStart(2, '0')}:${String(ist.getMinutes()).padStart(2, '0')}`;
  }
}

export function useLocalTime(): string {
  const [time, setTime] = useState<string>(() => formatIstTime(new Date()));

  useEffect(() => {
    const tick = () => setTime(formatIstTime(new Date()));
    const interval = window.setInterval(tick, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return time;
}
