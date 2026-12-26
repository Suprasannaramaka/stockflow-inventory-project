import { useEffect, useState } from "react";
import api from "../api/client";

const EMPTY_FORM = {
  name: "",
  description: "",
  email: "",
  phone: "",
  address: "",
};

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function formatError(err, fallback) {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  return typeof data === "string" ? data : JSON.stringify(data);
}

export default function Directory({ type }) {
  const isCategory = type === "categories";
  const endpoint = `/${type}/`;

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function load(signal) {
    setLoading(true);
    try {
      const { data } = await api.get(endpoint, { signal });
      setItems(normalizeList(data));
      setError("");
    } catch (err) {
      if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
      setError(formatError(err, "Could not load records."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setItems([]);
    setForm(EMPTY_FORM);
    setError("");
    load(controller.signal);
    return () => controller.abort();
  }, [endpoint]);

  function buildPayload() {
    const name = form.name.trim();
    if (isCategory) {
      return { name, description: form.description.trim() };
    }
    return {
      name,
      email: form.email.trim() || null,
      phone: form.phone.trim(),
      address: form.address.trim(),
    };
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post(endpoint, buildPayload());
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(formatError(err, "Save failed."));
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this record? It may be in use by products.")) return;
    setError("");
    try {
      await api.delete(`${endpoint}${id}/`);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(formatError(err, "Delete failed."));
    }
  }

  const title = isCategory ? "Categories" : "Suppliers";

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SETTINGS</p>
          <h1>{title}</h1>
          <p className="muted">Maintain your {title.toLowerCase()}.</p>
        </div>
      </div>

      <section className="panel">
        <h2>Add {isCategory ? "category" : "supplier"}</h2>
        <form className="form-grid" onSubmit={submit}>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </label>

          {isCategory ? (
            <label>
              Description
              <input
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </label>
          ) : (
            <>
              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </label>
              <label>
                Phone
                <input
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </label>
              <label className="span-two">
                Address
                <input
                  value={form.address}
                  onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                />
              </label>
            </>
          )}

          {error && <p className="error span-two">{error}</p>}

          <div className="span-two">
            <button type="submit" className="primary" disabled={submitting}>
              {submitting ? "Saving..." : `Add ${isCategory ? "category" : "supplier"}`}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Existing {title.toLowerCase()}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>{isCategory ? "Description" : "Email"}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3}>Loading...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={3}>No {title.toLowerCase()} found.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{isCategory ? item.description : item.email}</td>
                    <td>
                      <button
                        type="button"
                        className="table-action danger-text"
                        onClick={() => remove(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}