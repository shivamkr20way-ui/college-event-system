import { CalendarDays, Eye, Pencil, Plus, Users, WalletCards } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import Alert from "../components/Alert.jsx";
import AttendeeModal from "../components/AttendeeModal.jsx";
import EventFormModal from "../components/EventFormModal.jsx";
import { useAuth } from "../context/useAuth.js";
import { formatDateTime, getErrorMessage, isEventOwner } from "../utils.js";

export default function OrganizerDashboard() {
  const { user, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formEvent, setFormEvent] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [attendeeEvent, setAttendeeEvent] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/events");
      const allEvents = data.events || [];
      setEvents(isAdmin ? allEvents : allEvents.filter((event) => isEventOwner(event, user)));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user]);

  useEffect(() => {
    let active = true;
    api.get("/events")
      .then(({ data }) => {
        if (!active) return;
        const allEvents = data.events || [];
        setEvents(isAdmin ? allEvents : allEvents.filter((event) => isEventOwner(event, user)));
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isAdmin, user]);

  const metrics = useMemo(() => events.reduce((summary, event) => ({
    eventCount: summary.eventCount + 1,
    registrations: summary.registrations + (Number(event.registeredCount) || 0),
    availableSeats: summary.availableSeats + Math.max(0, (Number(event.maximumCapacity) || 0) - (Number(event.registeredCount) || 0)),
  }), { eventCount: 0, registrations: 0, availableSeats: 0 }), [events]);

  function showForm(event = null) {
    setFormEvent(event);
    setFormOpen(true);
  }

  async function saveEvent(payload) {
    setError("");
    setNotice("");
    try {
      const { data } = formEvent
        ? await api.put(`/events/${formEvent._id}`, payload)
        : await api.post("/events", payload);
      setNotice(formEvent ? "Event updated successfully." : "Event created successfully.");
      setFormOpen(false);
      setFormEvent(null);
      await loadEvents();
      return data;
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError));
    }
  }

  async function cancelEvent(event) {
    if (!window.confirm(`Cancel “${event.title}”? Students will no longer be able to register.`)) return;
    setError("");
    setNotice("");
    try {
      await api.put(`/events/${event._id}`, { status: "cancelled" });
      setNotice("Event cancelled. Existing registrations remain visible to the organizer.");
      await loadEvents();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const stats = [
    { label: "Total events", value: metrics.eventCount, icon: CalendarDays, tint: "bg-indigo-50 text-indigo-700" },
    { label: "Total registrations", value: metrics.registrations, icon: Users, tint: "bg-emerald-50 text-emerald-700" },
    { label: "Available seats", value: metrics.availableSeats, icon: WalletCards, tint: "bg-amber-50 text-amber-700" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-semibold text-indigo-700">Manage your campus events</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{isAdmin ? "Admin dashboard" : "Organizer dashboard"}</h1><p className="mt-2 text-sm text-slate-500">Create experiences, track registrations, and see who’s coming.</p></div>
        <button type="button" onClick={() => showForm()} className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:self-auto"><Plus size={17} /> Create new event</button>
      </div>

      {error && <div className="mt-6"><Alert message={error} onDismiss={() => setError("")} /></div>}
      {notice && <div className="mt-6"><Alert type="success" message={notice} onDismiss={() => setNotice("")} /></div>}

      <section className="mt-7 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}><Icon size={19} /></span></div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{loading ? "—" : value}</p>
          </article>
        ))}
      </section>

      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-bold text-slate-900">Your events</h2><p className="mt-1 text-sm text-slate-500">{events.length} {events.length === 1 ? "event" : "events"} in your dashboard</p></div></div>
        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl bg-white" />)}</div>
        ) : events.length ? (
          <div className="space-y-3">
            {events.map((event) => {
              const canManage = isAdmin || isEventOwner(event, user);
              return (
                <article key={event._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{event.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${event.status === "cancelled" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{event.status === "cancelled" ? "Cancelled" : "Upcoming"}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{event.category}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{formatDateTime(event.date)} · {event.venue}</p>
                    <p className="mt-1 text-xs text-slate-500">{event.registeredCount} registered · {Math.max(0, event.maximumCapacity - event.registeredCount)} seats available</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setAttendeeEvent(event)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><Eye size={15} /> Attendees</button>
                    {canManage && <button type="button" onClick={() => showForm(event)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><Pencil size={15} /> Edit</button>}
                    {canManage && event.status !== "cancelled" && <button type="button" onClick={() => cancelEvent(event)} className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50">Cancel event</button>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><CalendarDays size={22} /></span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Your event list is empty</h3>
            <p className="mt-2 text-sm text-slate-500">Create your first event and invite students to join in.</p>
            <button type="button" onClick={() => showForm()} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Plus size={16} /> Create an event</button>
          </div>
        )}
      </section>
      {formOpen && <EventFormModal event={formEvent} onClose={() => { setFormOpen(false); setFormEvent(null); }} onSave={saveEvent} />}
      {attendeeEvent && <AttendeeModal event={attendeeEvent} onClose={() => setAttendeeEvent(null)} />}
    </main>
  );
}
