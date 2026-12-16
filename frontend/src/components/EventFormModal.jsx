import { CalendarPlus, X } from "lucide-react";
import { useState } from "react";
import Alert from "./Alert.jsx";
import { toDateTimeLocal } from "../utils.js";

function localNow() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function EventFormModal({ event, onClose, onSave }) {
  const [form, setForm] = useState({
    title: event?.title || "",
    description: event?.description || "",
    category: event?.category || "",
    venue: event?.venue || "",
    date: toDateTimeLocal(event?.date),
    registrationDeadline: toDateTimeLocal(event?.registrationDeadline),
    maximumCapacity: event?.maximumCapacity ?? "",
    status: event?.status || "upcoming",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const eventDate = new Date(form.date);
    const deadline = new Date(form.registrationDeadline);
    const capacity = Number(form.maximumCapacity);

    const datesChanged = !event ||
      form.date !== toDateTimeLocal(event.date) ||
      form.registrationDeadline !== toDateTimeLocal(event.registrationDeadline);
    if (datesChanged && eventDate <= new Date()) return setError("Choose an event date in the future.");
    if (datesChanged && deadline <= new Date()) return setError("The registration deadline must be in the future.");
    if (datesChanged && deadline > eventDate) return setError("The registration deadline cannot be after the event date.");
    if (!Number.isInteger(capacity) || capacity < Math.max(1, event?.registeredCount || 0)) {
      return setError(`Capacity must be a positive whole number and cannot be less than the ${event?.registeredCount || 0} current registrations.`);
    }

    const payload = {
      ...form,
      maximumCapacity: capacity,
    };
    if (datesChanged) {
      payload.date = eventDate.toISOString();
      payload.registrationDeadline = deadline.toISOString();
    } else {
      delete payload.date;
      delete payload.registrationDeadline;
    }
    setSaving(true);
    try {
      await onSave(payload);
    } catch (saveError) {
      setError(saveError.message || "Could not save this event.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="event-form-title" className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><CalendarPlus size={20} /></div>
            <h2 id="event-form-title" className="text-xl font-bold text-slate-900">{event ? "Edit event" : "Create an event"}</h2>
            <p className="mt-1 text-sm text-slate-500">Share the details so students know what to expect.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && <Alert message={error} />}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">Event title
              <input required maxLength={150} value={form.title} onChange={(e) => updateField("title", e.target.value)} className="form-input" placeholder="e.g. Spring Music Showcase" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700">Category
              <input required value={form.category} onChange={(e) => updateField("category", e.target.value)} className="form-input" placeholder="Workshop, Culture..." />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700">Venue
              <input required value={form.venue} onChange={(e) => updateField("venue", e.target.value)} className="form-input" placeholder="Student Union Hall" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700">Event date & time
              <input required type="datetime-local" min={event ? undefined : localNow()} value={form.date} onChange={(e) => updateField("date", e.target.value)} className="form-input" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700">Registration deadline
              <input required type="datetime-local" min={event ? undefined : localNow()} max={form.date || undefined} value={form.registrationDeadline} onChange={(e) => updateField("registrationDeadline", e.target.value)} className="form-input" />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-slate-700">Maximum capacity
              <input required type="number" min={Math.max(1, event?.registeredCount || 1)} step="1" value={form.maximumCapacity} onChange={(e) => updateField("maximumCapacity", e.target.value)} className="form-input" />
            </label>
            {event && (
              <label className="space-y-1.5 text-sm font-medium text-slate-700">Event status
                <select value={form.status} onChange={(e) => updateField("status", e.target.value)} className="form-input">
                  <option value="upcoming">Upcoming</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            )}
            <label className="space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">Description
              <textarea required rows="4" value={form.description} onChange={(e) => updateField("description", e.target.value)} className="form-input resize-y" placeholder="What can attendees look forward to?" />
            </label>
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancel</button>
            <button disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60">
              {saving ? "Saving..." : event ? "Save changes" : "Create event"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
