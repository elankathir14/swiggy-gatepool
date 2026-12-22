import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loading, Title, api, rupees, useApi } from '../shared.jsx';

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: pool, error } = useApi(`/pools/${id}`);
  const [problem, setProblem] = useState('');
  if (!pool) return <Loading error={error} />;
  const { mine } = pool;
  if (!mine?.lines.length) return <p className="card">Your cart is empty. <Link className="underline" to={`/pools/${id}`}>Add food</Link></p>;

  const pay = async () => {
    try {
      await api(`/pools/${id}/pay`, 'POST');
      navigate(`/pools/${id}/tracking`);
    } catch (e) {
      setProblem(e.message);
    }
  };
  const Row = ({ label, value }) => <p className="flex justify-between py-1"><span>{label}</span><span>{value}</span></p>;

  return (
    <>
      <Title sub={`${pool.code} · you pay only for your own food`}>My payment</Title>
      <div className="card max-w-md">
        {mine.lines.map((l) => <Row key={l.id} label={`${l.qty} × ${l.name}`} value={rupees(l.qty * l.price)} />)}
        <div className="mt-2 border-t pt-2">
          <Row label="Food subtotal" value={rupees(mine.subtotal)} />
          <Row label="Shared delivery fee (illustrative)" value={rupees(mine.fee)} />
          <p className="mt-2 flex justify-between text-lg font-extrabold"><span>Total payable</span><span>{rupees(mine.total)}</span></p>
        </div>
        {mine.saving > 0 && <p className="mt-2 text-sm text-emerald-700">{rupees(mine.saving)} less than the illustrative solo fee. Actual fees would differ.</p>}
        {problem && <p role="alert" className="mt-2 text-red-700">{problem}</p>}
        {mine.paid
          ? <Link className="btn mt-4 w-full" to={`/pools/${id}/tracking`}>Paid · track delivery</Link>
          : <button className="btn mt-4 w-full" onClick={pay}>Confirm simulated payment</button>}
        <p className="mt-2 text-center text-xs text-zinc-400">No money moves and no payment details are collected.</p>
      </div>
    </>
  );
}
