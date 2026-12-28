
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [registerMode, setRegisterMode] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");

  const { login, register } = useAuth();
  const navigate = useNavigate();

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError("");

    try {
      if (registerMode) {
        await register(form.username, form.email, form.password);
      } else {
        await login(form.username, form.password);
      }

      navigate("/");
    } catch (err) {
      console.error("Status:", err.response?.status);
      console.error("Backend error:", err.response?.data);

      setError(
        JSON.stringify(err.response?.data) ||
        err.message ||
        "Unable to authenticate."
      );
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand">▦ StockFlow</div>

        <h1>{registerMode ? "Create your account" : "Welcome back"}</h1>

        <p className="muted">
          Manage products, stock and suppliers in one place.
        </p>

        <label>
          Username
          <input
            name="username"
            value={form.username}
            onChange={change}
            required
          />
        </label>

        {registerMode && (
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={change}
              required
            />
          </label>
        )}

        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            minLength="8"
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="primary full">
          {registerMode ? "Register" : "Sign in"}
        </button>

        <button
          type="button"
          className="link-button"
          onClick={() => setRegisterMode(!registerMode)}
        >
          {registerMode
            ? "Already registered? Sign in"
            : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}
