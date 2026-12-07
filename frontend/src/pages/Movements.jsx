import { useEffect, useState } from "react";
import api from "../api/client";

export default function Movements() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ product: "", movement_type: "IN", quantity: 1, note: "" });
  const [error, setError] = useState("");
  async function load() {
    const [m, p] = await Promise.all([api.get("/stock-movements/"), api.get("/products/")]);
    setItems(m.data); setProducts(p.data);
  }
  useEffect(() => { load().catch(() => setError("Unable to load stock movements.")); }, []);
  async function submit(e) {
    e.preventDefault(); setError("");
    try {
      await api.post("/stock-movements/adjust/", { ...form, product: Number(form.product), quantity: Number(form.quantity) });
      setForm({ product: "", movement_type: "IN", quantity: 1, note: "" }); await load();
    } catch (err) { setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || "Movement failed."); }
  }
  return <><div className="page-heading"><div><p className="eyebrow">STOCK CONTROL</p><h1>Stock movements</h1><p className="muted">Record every stock receipt and issue.</p></div></div>
    <section className="panel"><h2>Record a movement</h2><form className="form-grid" onSubmit={submit}>
      <label>Product<select required value={form.product} onChange={e => setForm({ ...form, product: e.target.value })}><option value="">Choose product</option>{products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name} (available: {p.quantity})</option>)}</select></label>
      <label>Movement type<select value={form.movement_type} onChange={e => setForm({ ...form, movement_type: e.target.value })}><option value="IN">Stock In</option><option value="OUT">Stock Out</option></select></label>
      <label>Quantity<input type="number" min="1" required value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} /></label>
      <label>Note<input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Purchase, sale, damaged…" /></label>
      {error && <p className="error span-two">{error}</p>}<div className="span-two"><button className="primary">Save movement</button></div>
    </form></section>
    <section className="panel"><h2>Movement history</h2><div className="table-wrap"><table><thead><tr><th>Date</th><th>SKU</th><th>Product</th><th>Type</th><th>Quantity</th><th>Recorded by</th><th>Note</th></tr></thead><tbody>{items.map(m => <tr key={m.id}><td>{new Date(m.created_at).toLocaleString()}</td><td>{m.sku}</td><td>{m.product_name}</td><td><span className={`pill ${m.movement_type === "IN" ? "success" : "warning"}`}>{m.movement_type}</span></td><td>{m.quantity}</td><td>{m.created_by_name}</td><td>{m.note}</td></tr>)}</tbody></table>{!items.length && <p className="empty">No movements recorded yet.</p>}</div></section>
  </>;
}
