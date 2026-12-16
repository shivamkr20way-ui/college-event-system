import { CalendarDays, CalendarRange, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import Alert from "../components/Alert.jsx";
import EventCard from "../components/EventCard.jsx";
import { getErrorMessage } from "../utils.js";

function EventSkeleton() {
  return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="h-36 animate-pulse bg-slate-100" /><div className="space-y-3 p-5"><div className="h-4 w-1/3 animate-pulse rounded bg-slate-100" /><div className="h-6 w-3/4 animate-pulse rounded bg-slate-100" /><div className="h-4 animate-pulse rounded bg-slate-100" /><div className="h-16 animate-pulse rounded-xl bg-slate-100" /></div></div>;
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [period, setPeriod] = useState("upcoming");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const categories = useMemo(() => [...new Set(events.map((event) => event.category).filter(Boolean))].sort(), [events]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/events", {
          params: {
            period,
            ...(title.trim() ? { title: title.trim() } : {}),
            ...(category ? { category } : {}),
            ...(date ? { date } : {}),
          },
        });
        if (active) setEvents(data.events || []);
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    }, title ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [period, title, category, date]);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[48px] border-white/10" />
        <div className="absolute -bottom-28 right-36 h-56 w-56 rounded-full bg-white/5" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-indigo-100"><Sparkles size={14} /> CAMPUS LIFE, HAPPENING</span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Find your next campus moment.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">From creative workshops to late-night showcases, there’s always something worth showing up for.</p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-700">The campus calendar</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{period === "upcoming" ? "Explore events" : "Past events"}</h2>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" aria-label="Event period">
            <button type="button" aria-pressed={period === "upcoming"} onClick={() => setPeriod("upcoming")} className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${period === "upcoming" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}><CalendarDays size={16} /> Upcoming</button>
            <button type="button" aria-pressed={period === "past"} onClick={() => setPeriod("past")} className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${period === "past" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}><CalendarRange size={16} /> Past events</button>
          </div>
        </div>
        <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:grid-cols-[minmax(220px,1.4fr)_minmax(150px,0.8fr)_minmax(150px,0.8fr)]">
          <label className="relative">
            <span className="sr-only">Search events by title</span>
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="form-input pl-10" placeholder="Search events by title..." />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
              <option value="">All categories</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="form-input" aria-label="Filter by date" />
          </label>
        </div>
      </section>

      {error && <div className="mt-6"><Alert message={error} /></div>}
      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <EventSkeleton key={item} />)}</div>
      ) : events.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event._id} event={event} />)}</div>
      ) : !error ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><CalendarDays size={23} /></span>
          <h3 className="mt-4 text-lg font-bold text-slate-900">No events found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Try another search or clear a filter. New campus plans are always around the corner.</p>
          {(title || category || date) && <button type="button" onClick={() => { setTitle(""); setCategory(""); setDate(""); }} className="mt-4 text-sm font-semibold text-indigo-700 hover:text-indigo-800">Clear filters</button>}
        </div>
      ) : null}
    </main>
  );
}
