import { Link } from 'react-router-dom';
import { Empty, Loading, Stat, Title, rupees, useApi } from '../shared.jsx';

export default function Profile() {
  const { data, error } = useApi('/me');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <Title sub={`${data.college} · ${data.hostel}`}>{data.name}</Title>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Pools joined" value={data.orders.length} />
        <Stat label="Completed" value={data.orders.filter((o) => o.stage === 7).length} />
        <Stat label="Reward points" value={data.points} note="Simulated" />
      </div>
      <h2 className="text-xl font-bold">Order and pool history</h2>
      {!data.orders.length && <Empty>No history yet.</Empty>}
      {data.orders.map((o) => (
        <Link key={o.id} to={`/pools/${o.id}`} className="card flex justify-between gap-3">
          <span>{o.code} · {o.restaurant.name}</span>
          <span className="text-right text-sm">{o.paid ? rupees(o.total) : 'Not paid'}<br />{o.status}</span>
        </Link>
      ))}
    </>
  );
}
