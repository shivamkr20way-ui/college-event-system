import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import EventDetails from "./pages/EventDetails.jsx";
import EventsPage from "./pages/EventsPage.jsx";
import Login from "./pages/Login.jsx";
import MyRegistrations from "./pages/MyRegistrations.jsx";
import OrganizerDashboard from "./pages/OrganizerDashboard.jsx";
import Register from "./pages/Register.jsx";

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">404 · Page not found</p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">Looks like this page took a detour.</h1>
      <p className="mt-3 text-slate-500">The link may be incorrect, or the page may have moved.</p>
      <Link to="/" className="mt-6 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Back to events</Link>
    </main>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/registrations"
          element={
            <ProtectedRoute roles={["student"]}>
              <MyRegistrations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["organizer", "admin"]}>
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="font-semibold text-slate-700">Campusly</span>
          <span>Make campus life count.</span>
        </div>
      </footer>
    </div>
  );
}
