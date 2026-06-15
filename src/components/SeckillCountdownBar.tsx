import { useCountdown } from '../hooks/useCountdown';
export function SeckillCountdownBar() {
  const timeLeft = useCountdown(new Date(Date.now() + 3600000));
  return <div className="bg-red-500 text-white text-center py-2 text-sm">{timeLeft}</div>;
}
