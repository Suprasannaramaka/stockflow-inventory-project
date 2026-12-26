import { useEffect, useState } from "react";
import api from "../api/client";

const EMPTY_FORM = {
  product: "",
  movement_type: "IN",
  quantity: 1,
  note: "",
};

function toArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatError(err, fallback) {
  const data = err?.response?.data;
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data === "string" && data.trim()) return data;
  if (data && typeof data === "object" && Object.keys(data).length > 0) {
    return JSON.stringify(data);
  }
  return err?.message || fallback;
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
}

export default function Movements() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function load(signal) {
    setLoading(true);
    try {
      const [m, p] = await Promise.all([
        api.get("/stock-movements/", { signal }),
        api.get("/products/", { signal }),
      ]);
      setItems(toArray(m.data));
      setProducts(toArray(p.data));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).catch((err) => {
      if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
      setError(formatError(err, "Unable to load stock movements."));
    });
    return () => controller.abort();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");

    const productId = Number(form.product);
    const qty = Number(form.quantity);
    if (!Number.isFinite(productId) || productId <= 0) {
      setError("Please select a valid product.");
      return;
    }
    if (!Number.isFinite(qty) || qty < 1) {
      setError("Quantity must be at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/stock-movements/adjust/", {
        product: productId,
        movement_type: form.movement_type,
        quantity: qty,
        note: form.note.trim(),
      });
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(formatError(err, "Movement failed."));
    } finally {
      setSubmitting(false);
    }
  }

  const safeItems = Array.isArray(items) ? items : [];
  const safeProducts = Array.isArray(products) ? products : [];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">STOCK CONTROL</p>
          <h1>Stock movements</h1>
          <p className="muted">Record every stock receipt and issue.</p>
        </div>
      </div>

      <section className="panel">
        <h2>Record a movement</h2>
        <form className="form-grid" onSubmit={submit}>
          <label>
            Product
            <select
              required
              value={form.product}
              onChange={(e) => setForm((prev) => ({ ...prev, product: e.target.value }))}
            >
              <option value="">Choose product</option>
              {safeProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} (available: {p.quantity})
                </option>
              ))}
            </select>
          </label>

          <label>
            Movement type
            <select
              value={form.movement_type}
              onChange={(e) => setForm((prev) => ({ ...prev, movement_type: e.target.value }))}
            >
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
          </label>

          <label>
            Quantity
            <input
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
            />
          </label>

          <label>
            Note
            <input
              value={form.note}
              onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
              placeholder="Purchase, sale, damaged…"
            />
          </label>

          {error && <p className="error span-two">{error}</p>}

          <div className="span-two">
            <button type="submit" className="primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save movement"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Movement history</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>SKU</th>
                <th>Product</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Recorded by</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {loading && safeItems.length === 0 ? (
                <tr>
                  <td colSpan={7}>Loading...</td>
                </tr>
              ) : (
                safeItems.map((m) => (
                  <tr key={m.id}>
                    <td>{formatDate(m.created_at)}</td>
                    <td>{m.sku}</td>
                    <td>{m.product_name}</td>
                    <td>
                      <span className={`pill ${m.movement_type === "IN" ? "success" : "warning"}`}>
                        {m.movement_type}
                      </span>
                    </td>
                    <td>{m.quantity}</td>
                    <td>{m.created_by_name}</td>
                    <td>{m.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && !safeItems.length && (
            <p className="empty">No movements recorded yet.</p>
          )}
        </div>
      </section>
    </>
  );
}