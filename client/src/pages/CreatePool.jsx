import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loading, Title, api, time, useApi } from '../shared.jsx';

const later = (minutes) => new Date(Date.now() + minutes * 60000).toISOString();

export default function CreatePool() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const restaurants = useApi('/restaurants');
  const meta = useApi('/meta');
  const [error, setError] = useState('');
  const [slots] = useState(() => ({ window: [60, 90, 120, 180].map(later), close: [15, 30, 45, 75].map(later) }));
  const [form, setForm] = useState({ restaurantId: params.get('restaurant') || '', gate: '', windowStart: slots.window[0], closesAt: slots.close[1], max: 6 });
  if (!restaurants.data || !meta.data) return <Loading error={restaurants.error || meta.error} />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      const pool = await api('/pools', 'POST', { ...form, max: Number(form.max) });
      navigate(`/pools/${pool.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Title sub="Start a shared delivery window for your gate.">Create a pool</Title>
      <form className="card grid max-w-xl gap-4" onSubmit={submit}>
        <label>Restaurant<select required className="field" value={form.restaurantId} onChange={set('restaurantId')}><option value="">Choose…</option>{restaurants.data.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label>Hostel gate<select required className="field" value={form.gate} onChange={set('gate')}><option value="">Choose…</option>{meta.data.gates.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Preferred delivery window<select className="field" value={form.windowStart} onChange={set('windowStart')}>{slots.window.map((s) => <option key={s} value={s}>{time(s)}</option>)}</select></label>
        <label>Order closing time<select className="field" value={form.closesAt} onChange={set('closesAt')}>{slots.close.map((s) => <option key={s} value={s}>{time(s)}</option>)}</select></label>
        <label>Maximum participants<input type="number" min="2" max="10" required className="field" value={form.max} onChange={set('max')} /></label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="btn">Create pool</button>
      </form>
    </>
  );
}
