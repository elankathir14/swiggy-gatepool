import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { Empty, Loading, PoolCard, Stat, Title, rupees, time, useApi } from '../shared.jsx';

export default function Dashboard() {
  const [when, setWhen] = useState('');
  const [budget, setBudget] = useState(150);
  const me = useApi('/me');
  const pools = useApi('/pools');
  const recs = useApi(`/recommendations?budget=${budget}&time=${when}`);
  if (!me.data || !pools.data || !recs.data) return <Loading error={me.error || pools.error || recs.error} />;
  const open = pools.data.filter((p) => p.open);

  return (
    <>
      <Title sub={`${me.data.college} · ${me.data.hostel}`}>Hi, {me.data.name} 👋</Title>

      {recs.data.closingSoon.map((p) => (
        <p key={p.id} className="flex gap-2 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
          <Bell size={18} />{p.code} ({p.restaurant.name}) closes at {time(p.closesAt)}.
        </p>
      ))}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Open pools" value={open.length} />
        <Stat label="Pools you joined" value={me.data.orders.length} />
        <Stat label="Your est. savings" value={rupees(me.data.savings)} note="Illustrative" />
        <Stat label="Reward points" value={me.data.points} note="Simulated" />
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-xl font-bold">Smart matches</h2><p className="text-xs text-zinc-500">Rule-based: your gate, preferred time and pool fill. No AI model is connected.</p></div>
          <label className="text-sm">Preferred time<input type="time" className="field" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
        </div>
        {recs.data.pools.length
          ? <div className="grid-cards">{recs.data.pools.map((p) => <PoolCard key={p.id} pool={p} reasons={p.reasons} />)}</div>
          : <Empty>No open pools right now. <Link className="underline" to="/create">Create one</Link>, or reset the demo.</Empty>}
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">Restaurants within your budget</h2>
        <label className="block text-sm">Budget including delivery: <b>{rupees(budget)}</b>
          <input type="range" min="60" max="250" step="10" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-orange-600" />
        </label>
        <ul className="divide-y divide-orange-100">
          {recs.data.restaurants.map((r) => (
            <li key={r.id}><Link className="flex justify-between gap-3 py-2 text-sm" to={`/restaurants/${r.id}`}><span>{r.emoji} {r.name}</span><span className="text-zinc-500">{r.options} dishes from {rupees(r.from)}</span></Link></li>
          ))}
        </ul>
        {!recs.data.restaurants.length && <p className="text-sm text-zinc-500">Nothing fits this budget.</p>}
      </section>

      <section className="card">
        <h2 className="font-bold">Recent orders</h2>
        {me.data.orders.length === 0 && <p className="mt-2 text-sm text-zinc-500">No orders yet. Join a pool to start.</p>}
        {me.data.orders.slice(0, 3).map((o) => (
          <Link key={o.id} to={`/pools/${o.id}`} className="mt-2 flex justify-between text-sm"><span>{o.code} · {o.restaurant.name}</span><span>{o.paid ? `${rupees(o.total)} · ${o.status}` : 'Not paid'}</span></Link>
        ))}
      </section>
    </>
  );
}
