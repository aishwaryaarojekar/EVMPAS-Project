import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogIn, UserPlus } from "lucide-react";

const DEMO_USERS = [
  ["admin@evmpas.com", "Admin"],
  ["manager@evmpas.com", "Manager"],
  ["procurement@evmpas.com", "Procurement"],
  ["finance@evmpas.com", "Finance"],
  ["priya@evmpas.com", "Employee"],
];

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "admin@evmpas.com", password: "password123", department: "", role: "EMPLOYEE",
  });

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="sidebar-brand-icon">EV</div>
          <div>
            <div className="auth-title">EVMPAS</div>
            <div className="auth-sub">Enterprise Vendor Management &amp; Procurement</div>
          </div>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" required value={form.name}
                  onChange={(e) => update("name", e.target.value)} placeholder="Jane Doe" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <input className="form-control" value={form.department}
                    onChange={(e) => update("department", e.target.value)} placeholder="IT" />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-control" value={form.role}
                    onChange={(e) => update("role", e.target.value)}>
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                    <option value="PROCUREMENT">Procurement</option>
                    <option value="FINANCE">Finance</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Email</label>
            <input className="form-control" type="email" required value={form.email}
              onChange={(e) => update("email", e.target.value)} placeholder="you@evmpas.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" required value={form.password}
              onChange={(e) => update("password", e.target.value)} placeholder="••••••••" />
          </div>

          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 12.5 }}>
          {mode === "login" ? (
            <span className="text-muted">
              New here?{" "}
              <a href="#" style={{ color: "var(--primary)", fontWeight: 600 }}
                onClick={(e) => { e.preventDefault(); setMode("register"); setError(""); }}>
                Create an account
              </a>
            </span>
          ) : (
            <span className="text-muted">
              Already registered?{" "}
              <a href="#" style={{ color: "var(--primary)", fontWeight: 600 }}
                onClick={(e) => { e.preventDefault(); setMode("login"); setError(""); }}>
                Sign in
              </a>
            </span>
          )}
        </div>

        {mode === "login" && (
          <div className="demo-hint">
            <b>Demo accounts</b> (password: <b>password123</b>)<br />
            {DEMO_USERS.map(([email, role]) => (
              <div key={email}>
                <a href="#" onClick={(e) => { e.preventDefault(); update("email", email); update("password", "password123"); }}>
                  {email}
                </a> — {role}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
