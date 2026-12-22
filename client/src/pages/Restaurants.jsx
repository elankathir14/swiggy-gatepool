import { Link } from 'react-router-dom';
import { Loading, Title, useApi } from '../shared.jsx';

export default function Restaurants() {
  const { data, error } = useApi('/restaurants');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <Title sub="Fictional restaurants and ratings for demonstration.">Restaurants</Title>
      <div className="grid-cards">
        {data.map((r) => (
          <Link key={r.id} to={`/restaurants/${r.id}`} className="card block hover:shadow-md">
            <div className="grid h-28 place-items-center rounded-xl bg-orange-100 text-5xl">{r.emoji}</div>
            <h2 className="mt-3 font-bold">{r.name}</h2>
            <p className="text-sm text-zinc-500">★ {r.rating} (demo) · {r.cuisine}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
