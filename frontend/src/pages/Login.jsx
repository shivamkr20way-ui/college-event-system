import { ArrowLeft, CalendarDays, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import { useAuth } from "../context/useAuth.js";
import { getErrorMessage } from "../utils.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-10 text-white md:flex">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-100"><ArrowLeft size={16} /> Back to events</Link>
          <div>
            <CalendarDays size={36} className="mb-6 text-indigo-200" />
            <h1 className="text-3xl font-bold leading-tight">Your campus, a little more connected.</h1>
            <p className="mt-4 leading-7 text-indigo-100">Sign in to find your next favorite campus moment and keep your plans in one place.</p>
          </div>
          <p className="text-xs text-indigo-200">Campusly · College Event Management</p>
        </div>
        <div className="p-7 sm:p-10">
          <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 md:hidden"><ArrowLeft size={16} /> Back to events</Link>
          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700"><LockKeyhole size={22} /></div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Log in to your account to explore and manage events.</p>
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && <Alert message={error} />}
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Email address
              <input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" placeholder="you@college.edu" />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">Password
              <input required type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input" placeholder="Enter your password" />
            </label>
            <button disabled={loading} className="mt-2 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60">
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">New to Campusly? <Link to="/register" className="font-semibold text-indigo-700 hover:text-indigo-800">Create an account</Link></p>
        </div>
      </div>
    </main>
  );
}
