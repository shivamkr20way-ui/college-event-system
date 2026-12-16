import { ArrowLeft, CalendarClock, CalendarDays, CheckCircle2, Clock3, MapPin, Ticket, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";
import Alert from "../components/Alert.jsx";
import { useAuth } from "../context/useAuth.js";
import { formatDateTime, getErrorMessage } from "../utils.js";

export default function EventDetails() {
  const { id } = useParams();
  const { user, isStudent } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadEvent() {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/events/${id}`);
        if (!active) return;
        setEvent(data.event);
        if (user?.role === "student") {
          try {
            const registrations = await api.get("/registrations/my");
            if (active) {
              const isRegistered = (registrations.data.registrations || []).some((registration) => {
                const eventId = registration.event?._id || registration.event;
                return String(eventId) === String(id);
              });
              setRegistered(isRegistered);
            }
          } catch (requestError) {
            if (active) setError(getErrorMessage(requestError));
          }
        } else {
          setRegistered(false);
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvent();
    return () => { active = false; };
  }, [id, user?.role]);

  const unavailableReason = useMemo(() => {
    if (!user) return "Log in with a student account to register.";
    if (!isStudent) return "Only student accounts can register for events.";
    if (registered) return "You’re already registered for this event.";
    if (!event) return "Event details are not available.";
    if (event.status === "cancelled") return "This event has been cancelled.";
    if (new Date(event.date).getTime() <= now) return "This event has already started or ended.";
    if (new Date(event.registrationDeadline).getTime() < now) return "The registration deadline has passed.";
    if (event.registeredCount >= event.maximumCapacity) return "This event has reached its maximum capacity.";
    return "";
  }, [event, isStudent, now, registered, user]);

  async function handleRegister() {
    setError("");
    setNotice("");
    setRegistering(true);
    try {
      const { data } = await api.post(`/events/${id}/register`);
      setRegistered(true);
      setEvent((current) => ({ ...current, registeredCount: data.totalRegistrations }));
      setNotice(data.message || "You have registered for the event.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setRegistering(false);
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><div className="h-64 animate-pulse rounded-3xl bg-indigo-100" /><div className="mt-6 h-48 animate-pulse rounded-2xl bg-white" /></main>;
  }
  if (!event) {
    return <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6"><Alert message={error || "Event not found."} /><Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft size={16} /> Back to events</Link></main>;
  }

  const seatsLeft = Math.max(0, event.maximumCapacity - event.registeredCount);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-700"><ArrowLeft size={16} /> All events</Link>
      {error && <div className="mb-4"><Alert message={error} /></div>}
      {notice && <div className="mb-4"><Alert type="success" message={notice} /></div>}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="absolute -right-12 -top-28 h-72 w-72 rounded-full border-[42px] border-white/10" />
        <div className="relative max-w-3xl">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">{event.category}</span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-4 flex items-center gap-2 text-indigo-100"><MapPin size={17} /> {event.venue}</p>
          <p className="mt-2 text-sm text-indigo-100">Organized by {event.createdBy?.name || "Campus organizer"}</p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">About this event</h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">{event.description}</p>
          <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700"><CalendarDays size={19} /></span><div><p className="text-xs font-medium text-slate-500">Event date & time</p><p className="mt-1 text-sm font-semibold text-slate-900">{formatDateTime(event.date)}</p></div></div>
            <div className="flex items-start gap-3"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700"><CalendarClock size={19} /></span><div><p className="text-xs font-medium text-slate-500">Registration deadline</p><p className="mt-1 text-sm font-semibold text-slate-900">{formatDateTime(event.registrationDeadline)}</p></div></div>
          </div>
        </section>
        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Ticket size={21} /></span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Save your spot</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-slate-500"><Users size={16} /> Seats remaining</span><strong className="text-slate-900">{seatsLeft} / {event.maximumCapacity}</strong></div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${event.maximumCapacity ? (event.registeredCount / event.maximumCapacity) * 100 : 0}%` }} /></div>
            <p className="flex items-center gap-2 text-xs text-slate-500"><Clock3 size={14} /> Deadline: {formatDate(event.registrationDeadline)}</p>
          </div>
          {registered && <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700"><CheckCircle2 size={17} /> You’re registered</div>}
          {user ? (
            <button type="button" onClick={handleRegister} disabled={Boolean(unavailableReason) || registering} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
              {registering ? "Registering..." : registered ? "Registered" : "Register now"}
            </button>
          ) : (
            <button type="button" onClick={() => navigate("/login", { state: { from: { pathname: `/events/${id}` } } })} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">Log in to register</button>
          )}
          {unavailableReason && <p className="mt-3 text-center text-xs leading-5 text-slate-500">{unavailableReason}</p>}
        </aside>
      </div>
    </main>
  );
}
