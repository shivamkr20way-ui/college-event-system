import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function Alert({ type = "error", message, onDismiss }) {
  if (!message) return null;
  const success = type === "success";

  return (
    <div
      role={success ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        success
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-rose-200 bg-rose-50 text-rose-800"
      }`}
    >
      {success ? <CheckCircle2 className="mt-0.5 shrink-0" size={18} /> : <AlertCircle className="mt-0.5 shrink-0" size={18} />}
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button type="button" aria-label="Dismiss message" onClick={onDismiss} className="rounded p-0.5 opacity-70 hover:opacity-100">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
