import { useState } from 'react';
import { Empty, Loading, PoolCard, Title, useApi } from '../shared.jsx';

export default function Discover() {
  const { data, error } = useApi('/pools');
  const [filter, setFilter] = useState({ restaurant: '', gate: '', within: '' });
  if (!data) return <Loading error={error} />;

  const options = (values) => [...new Set(values)].map((v) => <option key={v}>{v}</option>);
  const set = (key) => (e) => setFilter({ ...filter, [key]: e.target.value });
  const shown = data.filter((p) =>
    p.stage <= 1
    && (!filter.restaurant || p.restaurant.name === filter.restaurant)
    && (!filter.gate || p.gate === filter.gate)
    && (!filter.within || new Date(p.windowStart) - Date.now() <= filter.within * 60000));

  return (
    <>
      <Title sub="Join a shared drop. Your food and payment stay your own.">Discover pools</Title>
      <div className="card grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Restaurant<select className="field" value={filter.restaurant} onChange={set('restaurant')}><option value="">All</option>{options(data.map((p) => p.restaurant.name))}</select></label>
        <label className="text-sm">Hostel gate<select className="field" value={filter.gate} onChange={set('gate')}><option value="">All</option>{options(data.map((p) => p.gate))}</select></label>
        <label className="text-sm">Delivery time<select className="field" value={filter.within} onChange={set('within')}><option value="">Any time</option><option value="60">Within 1 hour</option><option value="90">Within 90 minutes</option><option value="180">Within 3 hours</option></select></label>
      </div>
      {shown.length ? <div className="grid-cards">{shown.map((p) => <PoolCard key={p.id} pool={p} />)}</div> : <Empty>No pools match these filters.</Empty>}
    </>
  );
}
