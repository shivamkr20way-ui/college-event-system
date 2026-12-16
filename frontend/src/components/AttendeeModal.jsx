import { Search, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { formatDateTime, getErrorMessage } from "../utils.js";
import Alert from "./Alert.jsx";

export default function AttendeeModal({ event, onClose }) {
  const [search, setSearch] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [matchingCount, setMatchingCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/events/${event._id}/registrations`, {
          params: search.trim() ? { search: search.trim() } : {},
        });
        if (active) {
          setRegistrations(data.registrations || []);
          setMatchingCount(data.matchingRegistrations ?? data.registrations?.length ?? 0);
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [event._id, search]);

  const availableSeats = Math.max(0, event.maximumCapacity - event.registeredCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="attendees-title" className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Users size={20} /></div>
            <h2 id="attendees-title" className="text-xl font-bold text-slate-900">Event attendees</h2>
            <p className="mt-1 text-sm text-slate-500">{event.title}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 px-6 py-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-medium text-slate-500">Total registrations</p><p className="mt-1 text-xl font-bold text-slate-900">{event.registeredCount}</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-medium text-slate-500">Available seats</p><p className="mt-1 text-xl font-bold text-slate-900">{availableSeats}</p></div>
          <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1"><p className="text-xs font-medium text-slate-500">Search results</p><p className="mt-1 text-xl font-bold text-slate-900">{matchingCount}</p></div>
        </div>
        <div className="px-6 pb-4">
          <label className="relative block">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="form-input pl-10" placeholder="Search students by name or email" />
          </label>
        </div>
        <div className="max-h-[50vh] overflow-auto px-6 pb-6">
          {error && <Alert message={error} />}
          {loading ? (
            <div className="space-y-3 py-2">{[1, 2, 3].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
          ) : !error && registrations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              {search ? "No attendees match this search." : "No registrations yet."}
            </div>
          ) : !error ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-4 py-3 font-semibold">Student</th><th className="px-4 py-3 font-semibold">Email</th><th className="px-4 py-3 font-semibold">Registered</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((registration) => (
                    <tr key={registration._id} className="text-slate-700">
                      <td className="px-4 py-3 font-medium text-slate-900">{registration.student?.name || "Student"}</td>
                      <td className="px-4 py-3">{registration.student?.email || "—"}</td>
                      <td className="px-4 py-3">{formatDateTime(registration.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
