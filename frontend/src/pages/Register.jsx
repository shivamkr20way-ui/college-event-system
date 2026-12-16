import { ArrowLeft, CalendarDays, UserRoundPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import { useAuth } from "../context/useAuth.js";
import { getErrorMessage } from "../utils.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Your name must be at least 2 characters long.");
      return;
    }
    if (form.password.length < 8) {
      setError("Your password must be at least 8 characters long.");
      return;
    }
    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-600 p-10 text-white md:flex">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-100"><ArrowLeft size={16} /> Back to events</Link>
          <div>
            <CalendarDays size={36} className="mb-6 text-indigo-200" />
            <h1 className="text-3xl font-bold leading-tight">Make room for something memorable.</h1>
            <p className="mt-4 leading-7 text-indigo-100">Create your free student account and get the most out of campus life.</p>
          </div>
          <p className="text-xs text-indigo-200">Campusly · College Event Management</p>
        </div>
        <div className="p-7 sm:p-10">
          <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 md:hidden"><ArrowLeft size={16} /> Back to events</Link>
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><UserRoundPlus size={22} /></div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create your account</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">A few details and you’re ready to discover campus events.</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && <Alert message={error} />}
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Full name
              <input required minLength={2} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" placeholder="Alex Student" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Email address
              <input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" placeholder="you@college.edu" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Password
              <input required type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input" placeholder="At least 8 characters" />
            </label>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs leading-5 text-indigo-900">
              <span className="font-semibold">Account type: Student.</span> Public signup creates student accounts. An administrator can promote trusted users to organizer access.
            </div>
            <button disabled={loading} className="mt-2 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60">
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-indigo-700 hover:text-indigo-800">Log in</Link></p>
        </div>
      </div>
    </main>
  );
}
