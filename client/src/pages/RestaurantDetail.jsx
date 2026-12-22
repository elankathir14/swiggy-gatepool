import { Link, useParams } from 'react-router-dom';
import { Loading, PoolCard, Title, rupees, useApi } from '../shared.jsx';

export default function RestaurantDetail() {
  const { id } = useParams();
  const restaurant = useApi(`/restaurants/${id}`);
  const pools = useApi('/pools');
  if (!restaurant.data || !pools.data) return <Loading error={restaurant.error || pools.error} />;
  const r = restaurant.data;
  const here = pools.data.filter((p) => p.restaurant.id === id && (p.open || (p.mine && p.stage <= 1)));

  return (
    <>
      <Title sub={`★ ${r.rating} (demo) · ${r.cuisine}`}>{r.emoji} {r.name}</Title>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Order through a pool</h2>
        <div className="grid-cards">{here.map((p) => <PoolCard key={p.id} pool={p} />)}</div>
        <Link className="btn-light" to={`/create?restaurant=${id}`}>Create a pool for this restaurant</Link>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Menu preview</h2>
        <div className="grid-cards">
          {r.menu.map((i) => (
            <div key={i.id} className="card">
              <div className="grid h-20 place-items-center rounded-xl bg-orange-50 text-4xl">{i.emoji}</div>
              <h3 className="mt-2 font-bold">{i.name} · {rupees(i.price)}</h3>
              <p className="text-sm text-zinc-500">{i.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
