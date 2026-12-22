import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Loading, Stat, Title, useApi } from '../shared.jsx';

export default function Analytics() {
  const { data, error } = useApi('/analytics');
  if (!data) return <Loading error={error} />;
  return (
    <>
      <Title sub="Demonstration data, not results from a pilot.">Admin analytics</Title>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Participating students" value={data.students} />
        <Stat label="Active pools" value={data.activePools} />
        <Stat label="Coordinated orders" value={data.orders} note="Paid, simulated" />
        <Stat label="Avg. participants per pool" value={data.average} />
        <Stat label="Est. orders per trip" value={data.ordersPerTrip} note={`${data.tripsAvoided} trips avoided if one rider per pool`} />
        <Stat label="Pool completion rate" value={`${data.completionRate}%`} note="Includes sample history" />
      </div>
      <section className="card">
        <h2 className="mb-3 font-bold">Current pool fill (demo)</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data.byPool}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="pool" fontSize={12} /><YAxis allowDecimals={false} width={28} /><Tooltip /><Legend /><Bar dataKey="joined" fill="#ea580c" /><Bar dataKey="capacity" fill="#fed7aa" /></BarChart>
        </ResponsiveContainer>
      </section>
      <section className="card">
        <h2 className="mb-3 font-bold">Sample week: pools created and completed (invented)</h2>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data.history}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis width={28} /><Tooltip /><Legend /><Line dataKey="created" stroke="#a1a1aa" /><Line dataKey="completed" stroke="#ea580c" strokeWidth={3} /></LineChart>
        </ResponsiveContainer>
      </section>
    </>
  );
}
