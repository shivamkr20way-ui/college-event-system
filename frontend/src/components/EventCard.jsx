import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate, formatDateTime } from "../utils.js";

function getStatus(event) {
  if (event.status === "cancelled") return { label: "Cancelled", className: "bg-rose-50 text-rose-700" };
  if (new Date(event.registrationDeadline) < new Date()) {
    return { label: "Deadline passed", className: "bg-rose-50 text-rose-700" };
  }
  if (event.registeredCount >= event.maximumCapacity) return { label: "Full", className: "bg-rose-50 text-rose-700" };
  if (event.maximumCapacity > 0 && event.registeredCount / event.maximumCapacity >= 0.8) {
    return { label: "Filling fast", className: "bg-amber-50 text-amber-700" };
  }
  return { label: "Open", className: "bg-emerald-50 text-emerald-700" };
}

export default function EventCard({ event }) {
  const status = getStatus(event);
  const capacity = Number(event.maximumCapacity) || 0;
  const registered = Number(event.registeredCount) || 0;
  const seats = Math.max(0, capacity - registered);
  const progress = capacity ? Math.min(100, (registered / capacity) * 100) : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex h-36 items-end overflow-hidden bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100 p-5">
        <div className="absolute -right-7 -top-14 h-44 w-44 rounded-full border-[24px] border-white/40" />
        <div className="absolute right-8 top-6 h-16 w-16 rounded-2xl bg-white/50 rotate-12" />
        <span className="relative rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm">
          {event.category}
        </span>
        <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-indigo-700">
          <CalendarDays size={15} /> {formatDateTime(event.date)}
        </p>
        <h2 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900">{event.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p>
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <MapPin size={16} className="shrink-0" /> <span className="truncate">{event.venue}</span>
        </div>
        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-600"><Users size={14} /> {registered} / {capacity} registered</span>
            <span className="font-semibold text-slate-700">{seats} seats left</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>Register by {formatDate(event.registrationDeadline)}</span>
          <Link to={`/events/${event._id}`} className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-800">
            Details <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
