import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { Loading, Title, api, rupees, time, useApi } from '../shared.jsx';

export default function Pool() {
  const { id } = useParams();
  const { data: pool, error, setData } = useApi(`/pools/${id}`);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  if (!pool) return <Loading error={error} />;
  const { mine } = pool;
  const locked = !mine || mine.paid || pool.stage > 1;

  const run = async (path, method, body) => {
    setBusy(true);
    try {
      setData(await api(`/pools/${id}${path}`, method, body));
      setProblem('');
    } catch (e) {
      setProblem(e.message);
    }
    setBusy(false);
  };
  const qtyOf = (itemId) => mine?.lines.find((l) => l.id === itemId)?.qty || 0;
  const change = (itemId, delta) => {
    const items = pool.menu
      .map((i) => ({ id: i.id, qty: qtyOf(i.id) + (i.id === itemId ? delta : 0) }))
      .filter((i) => i.qty > 0);
    run('/cart', 'PUT', { items });
  };

  return (
    <>
      <Title sub={`${pool.gate} · ${time(pool.windowStart)} – ${time(pool.windowEnd)} · orders close ${time(pool.closesAt)}`}>{pool.code} · {pool.restaurant.name}</Title>
      <div className="card flex flex-wrap items-center justify-between gap-2">
        <span><b>{pool.joined}</b> of {pool.max} students joined · {pool.paidCount} paid</span>
        <span className="chip">{pool.status}</span>
      </div>
      {!mine && <button className="btn" disabled={!pool.open || busy} onClick={() => run('/join', 'POST')}>Join pool</button>}
      {problem && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{problem}</p>}

      <div className="grid-cards">
        {pool.menu.map((i) => (
          <div key={i.id} className="card">
            <div className="grid h-24 place-items-center rounded-xl bg-orange-50 text-5xl">{i.emoji}</div>
            <h3 className="mt-2 font-bold">{i.name}</h3>
            <p className="text-sm text-zinc-500">{i.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <b>{rupees(i.price)}</b>
              {qtyOf(i.id) === 0
                ? <button className="btn-light" aria-label={`Add ${i.name}`} disabled={locked || busy} onClick={() => change(i.id, 1)}>Add</button>
                : (
                  <span className="flex items-center gap-2">
                    <button className="btn-light" aria-label={`Remove one ${i.name}`} disabled={locked || busy} onClick={() => change(i.id, -1)}><Minus size={16} /></button>
                    <b>{qtyOf(i.id)}</b>
                    <button className="btn-light" aria-label={`Add one ${i.name}`} disabled={locked || busy || qtyOf(i.id) >= 10} onClick={() => change(i.id, 1)}><Plus size={16} /></button>
                  </span>
                )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">My cart</h2>
          {!mine?.lines.length && <p className="mt-2 text-sm text-zinc-500">Your cart is empty.</p>}
          {mine?.lines.map((l) => <p key={l.id} className="mt-2 flex justify-between text-sm"><span>{l.qty} × {l.name}</span><span>{rupees(l.qty * l.price)}</span></p>)}
          {mine?.lines.length > 0 && <p className="mt-3 border-t pt-2 font-bold">Food subtotal {rupees(mine.subtotal)}</p>}
        </section>
        <section className="card">
          <h2 className="font-bold">Shared pool order</h2>
          <p className="text-xs text-zinc-400">Paid items only, with no names attached.</p>
          {!pool.combined.length && <p className="mt-2 text-sm text-zinc-500">No paid items yet.</p>}
          {pool.combined.map((l) => <p key={l.name} className="mt-2 text-sm">{l.qty} × {l.name}</p>)}
        </section>
      </div>

      {mine?.paid
        ? <Link className="btn w-full" to={`/pools/${id}/tracking`}>Track delivery</Link>
        : mine?.lines.length > 0 && <Link className="btn w-full" to={`/pools/${id}/checkout`}>Review my payment · {rupees(mine.total)}</Link>}
    </>
  );
}
