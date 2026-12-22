import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Users } from 'lucide-react';

export async function api(path, method = 'GET', body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Could not reach the server');
  return data;
}

export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '' });
  const reload = useCallback(
    () => api(path).then((data) => setState({ data, error: '' })).catch((e) => setState({ data: null, error: e.message })),
    [path],
  );
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload, setData: (data) => setState({ data, error: '' }) };
}

export const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
export const rupees = (n) => `₹${n}`;

export const Loading = ({ error }) =>
  error ? <p role="alert" className="card text-red-700">{error}</p> : <p className="card text-zinc-500">Loading…</p>;

export const Empty = ({ children }) => <p className="card text-zinc-500">{children}</p>;

export const Title = ({ children, sub }) => (
  <header>
    <h1 className="text-2xl font-extrabold sm:text-3xl">{children}</h1>
    {sub && <p className="mt-1 text-zinc-500">{sub}</p>}
  </header>
);

export const Stat = ({ label, value, note }) => (
  <div className="card">
    <p className="text-sm text-zinc-500">{label}</p>
    <p className="text-2xl font-extrabold">{value}</p>
    {note && <p className="text-xs text-zinc-400">{note}</p>}
  </div>
);

export function PoolCard({ pool, reasons }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const open = async () => {
    try {
      if (!pool.mine) await api(`/pools/${pool.id}/join`, 'POST');
      navigate(`/pools/${pool.id}`);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <article className="card flex flex-col gap-3" data-testid={pool.code}>
      <div className="flex justify-between gap-2">
        <span className="chip">{pool.code}</span>
        <span className="text-xs text-zinc-500">{pool.status}</span>
      </div>
      <h3 className="font-bold">{pool.restaurant.emoji} {pool.restaurant.name}</h3>
      <ul className="space-y-1 text-sm text-zinc-600">
        <li className="flex gap-2"><MapPin size={16} />{pool.gate}</li>
        <li className="flex gap-2"><Clock size={16} />{time(pool.windowStart)} – {time(pool.windowEnd)} · closes {time(pool.closesAt)}</li>
        <li className="flex gap-2"><Users size={16} />{pool.joined} joined · {pool.slots} places left</li>
      </ul>
      <div className="h-2 rounded-full bg-orange-100"><div className="h-2 rounded-full bg-orange-500" style={{ width: `${(pool.joined / pool.max) * 100}%` }} /></div>
      <p className="text-sm">Est. delivery share <b>{rupees(pool.estimatedFee)}</b> <span className="text-zinc-400">(illustrative)</span></p>
      <p className="text-xs text-zinc-500">Fill chance: {pool.prediction.level}. {pool.prediction.reason}.</p>
      {reasons && <p className="text-xs font-medium text-emerald-700">{reasons.join(' · ')}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn mt-auto" disabled={!pool.mine && !pool.open} onClick={open}>
        {pool.mine ? 'View my pool' : pool.open ? 'Join pool' : 'Closed'}
      </button>
    </article>
  );
}
