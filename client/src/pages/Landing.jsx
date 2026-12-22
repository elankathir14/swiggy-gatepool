import { Link } from 'react-router-dom';

const steps = [
  ['1. Join a pool', 'Find an open delivery window for your hostel gate. You do not need to know the others.'],
  ['2. Order and pay for yourself', 'Pick your own food. Nobody has to collect money from friends.'],
  ['3. One gate drop', 'All orders in the pool arrive together. Collect yours with a pickup code.'],
];

export default function Landing() {
  return (
    <>
      <section className="rounded-3xl bg-gradient-to-br from-orange-600 to-orange-500 p-8 text-white sm:p-14">
        <p className="text-sm font-semibold opacity-90">Pilot concept · VSB Engineering College, Karur</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-black sm:text-5xl">One Campus. Multiple Orders. One Smart Drop.</h1>
        <p className="mt-4 max-w-xl">Shared delivery windows for hostel students. Your order and your payment stay separate.</p>
        <Link to="/dashboard" className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-bold text-orange-700">Open GatePool</Link>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {steps.map(([title, text]) => (
          <div key={title} className="card"><h2 className="font-bold">{title}</h2><p className="mt-2 text-sm text-zinc-600">{text}</p></div>
        ))}
      </section>
    </>
  );
}
