import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Loading, Title, api, useApi } from '../shared.jsx';

export default function Tracking() {
  const { id } = useParams();
  const { data: pool, error, setData } = useApi(`/pools/${id}`);
  const meta = useApi('/meta');
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState('');
  if (!pool || !meta.data) return <Loading error={error || meta.error} />;
  if (!pool.mine?.paid) return <p className="card">Tracking starts after payment. <Link className="underline" to={`/pools/${id}`}>Back to pool</Link></p>;

  const run = async (path, body) => {
    try {
      setData(await api(`/pools/${id}${path}`, 'POST', body));
      setProblem('');
    } catch (e) {
      setProblem(e.message);
    }
  };

  return (
    <>
      <Title sub={`${pool.code} · ${pool.gate}`}>Delivery tracking</Title>
      <ol className="card space-y-3">
        {meta.data.stages.map((label, index) => (
          <li key={label} className={`flex items-center gap-3 ${index <= pool.stage ? 'font-semibold' : 'text-zinc-400'}`}>
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs ${index <= pool.stage ? 'bg-orange-600 text-white' : 'bg-zinc-100'}`}>{index < pool.stage || pool.stage === 7 ? <Check size={14} /> : index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      {problem && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">{problem}</p>}
      {pool.stage < 6 && (
        <div className="card">
          <button className="btn" onClick={() => run('/advance')}>{pool.stage <= 1 ? 'Close pool and confirm order' : 'Show next status'}</button>
          <p className="mt-2 text-xs text-zinc-500">Demo control. It stands in for restaurant and delivery partner updates.</p>
        </div>
      )}
      {pool.stage === 6 && (
        <form className="card max-w-md" onSubmit={(e) => { e.preventDefault(); run('/pickup', { code }); }}>
          <p>Your pickup code is <b className="text-2xl tracking-widest" data-testid="pickup-code">{pool.mine.pickupCode}</b></p>
          <label className="mt-3 block text-sm">Enter the code at the gate<input className="field" inputMode="numeric" pattern="\d{4}" required value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <button className="btn mt-3">Complete pickup</button>
        </form>
      )}
      {pool.stage === 7 && (
        <div className="card">
          <p className="font-bold text-emerald-700">Pickup complete. You earned 20 demo reward points.</p>
          <div className="mt-3 flex flex-wrap gap-2"><Link className="btn" to="/dashboard">View dashboard</Link><Link className="btn-light" to="/analytics">View analytics</Link></div>
        </div>
      )}
    </>
  );
}
