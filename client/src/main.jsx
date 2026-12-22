import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { BarChart3, Home, PlusCircle, Search, Store, User } from 'lucide-react';
import './index.css';
import { api, useApi } from './shared.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Discover from './pages/Discover.jsx';
import CreatePool from './pages/CreatePool.jsx';
import Restaurants from './pages/Restaurants.jsx';
import RestaurantDetail from './pages/RestaurantDetail.jsx';
import Pool from './pages/Pool.jsx';
import Checkout from './pages/Checkout.jsx';
import Tracking from './pages/Tracking.jsx';
import Profile from './pages/Profile.jsx';
import Analytics from './pages/Analytics.jsx';

const links = [
  ['/dashboard', 'Home', Home],
  ['/discover', 'Pools', Search],
  ['/create', 'Create', PlusCircle],
  ['/restaurants', 'Food', Store],
  ['/profile', 'Profile', User],
  ['/analytics', 'Admin', BarChart3],
];

function App() {
  const { data: meta } = useApi('/meta');
  const { pathname, key } = useLocation();
  const reset = async () => {
    await api('/demo/reset', 'POST');
    window.location.assign('/dashboard');
  };
  return (
    <div className="pb-24 md:pb-0">
      <header className="sticky top-0 z-10 border-b border-orange-100 bg-white/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-xl font-black">Gate<span className="text-orange-600">Pool</span></Link>
          <nav className="hidden gap-1 md:flex">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-orange-100 text-orange-800' : 'text-zinc-600'}`}>{label}</NavLink>
            ))}
          </nav>
          <button className="text-xs font-semibold text-zinc-500 underline" onClick={reset}>Reset demo</button>
        </div>
        <p className="bg-zinc-900 px-4 py-1 text-center text-xs text-white">{meta?.provider.label || 'Demo prototype'} · payments are simulated</p>
      </header>

      <main key={pathname + key} className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/create" element={<CreatePool />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurants/:id" element={<RestaurantDetail />} />
          <Route path="/pools/:id" element={<Pool />} />
          <Route path="/pools/:id/checkout" element={<Checkout />} />
          <Route path="/pools/:id/tracking" element={<Tracking />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="*" element={<p className="card">Page not found. <Link className="underline" to="/dashboard">Go home</Link></p>} />
        </Routes>
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-zinc-400">Student concept prototype. Not affiliated with or endorsed by Swiggy. All data is fictional.</footer>

      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-6 border-t border-orange-100 bg-white md:hidden">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center py-2 text-[11px] font-semibold ${isActive ? 'text-orange-600' : 'text-zinc-500'}`}><Icon size={20} />{label}</NavLink>
        ))}
      </nav>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
