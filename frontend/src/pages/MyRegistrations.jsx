import { CalendarDays, MapPin, TicketX } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import Alert from "../components/Alert.jsx";
import { formatDateTime, getErrorMessage } from "../utils.js";

function cancelAvailability(event) {
  if (!event) return "This event is no longer available.";
  if (new Date() >= new Date(event.date)) return "Cancellation is closed because the event has started or ended.";
  if (new Date() > new Date(event.registrationDeadline)) return "The registration deadline has passed.";
  return "";
}

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/registrations/my")
      .then(({ data }) => { if (active) setRegistrations(data.registrations || []); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleCancel(registration) {
    if (!window.confirm("Cancel your registration for this event?")) return;
    setError("");
    setNotice("");
    try {
      const { data } = await api.delete(`/registrations/${registration._id}`);
      setRegistrations((current) => current.filter((item) => item._id !== registration._id));
      setNotice(data.message || "Registration cancelled successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-indigo-700">Your campus calendar</p>
      <div className="mt-1 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><h1 className="text-3xl font-bold tracking-tight text-slate-900">My registrations</h1><p className="mt-2 text-sm text-slate-500">All the events you’ve saved a seat for.</p></div>
        <Link to="/" className="self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:self-auto">Find more events</Link>
      </div>
      {error && <div className="mt-6"><Alert message={error} /></div>}
      {notice && <div className="mt-6"><Alert type="success" message={notice} /></div>}
      {loading ? (
        <div className="mt-7 space-y-4">{[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-white" />)}</div>
      ) : registrations.length ? (
        <div className="mt-7 space-y-4">
          {registrations.map((registration) => {
            const event = registration.event;
            const unavailable = cancelAvailability(event);
            return (
              <article key={registration._id} className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><CalendarDays size={21} /></span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={event ? `/events/${event._id}` : "#"} className="text-lg font-bold text-slate-900 hover:text-indigo-700">{event?.title || "Event unavailable"}</Link>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${event?.status === "cancelled" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{event?.status === "cancelled" ? "Cancelled" : "Registered"}</span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays size={15} /> {formatDateTime(event?.date)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15} /> {event?.venue || "Venue unavailable"}</p>
                    {unavailable && <p className="mt-2 text-xs text-slate-500">{unavailable}</p>}
                  </div>
                </div>
                <button type="button" disabled={Boolean(unavailable)} onClick={() => handleCancel(registration)} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 sm:self-center">
                  <TicketX size={16} /> Cancel registration
                </button>
              </article>
            );
          })}
        </div>
      ) : !error ? (
        <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><CalendarDays size={22} /></span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Nothing on your calendar yet</h2>
          <p className="mt-2 text-sm text-slate-500">Browse upcoming campus events and register for something you love.</p>
          <Link to="/" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Explore events</Link>
        </div>
      ) : null}
    </main>
  );
}
