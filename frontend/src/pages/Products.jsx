import { useEffect, useState } from "react";
import api from "../api/client";

const blank = { sku: "", name: "", description: "", category: "", supplier: "", cost_price: "0", selling_price: "0", quantity: 0, reorder_level: 5 };
export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  async function load() {
    const [p, c, s] = await Promise.all([api.get("/products/", { params: { search } }), api.get("/categories/"), api.get("/suppliers/")]);
    setProducts(p.data); setCategories(c.data); setSuppliers(s.data);
  }
  useEffect(() => { load().catch(() => setError("Unable to load products.")); }, [search]);
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  function startEdit(p) { setEditing(p.id); setForm({ ...p, category: p.category, supplier: p.supplier || "" }); }
  function reset() { setEditing(null); setForm(blank); setError(""); }
  async function submit(e) {
    e.preventDefault(); setError("");
    const payload = { ...form, category: Number(form.category), supplier: form.supplier ? Number(form.supplier) : null, quantity: Number(form.quantity), reorder_level: Number(form.reorder_level) };
    try {
      if (editing) await api.put(`/products/${editing}/`, payload);
      else await api.post("/products/", payload);
      reset(); await load();
    } catch (err) { setError(JSON.stringify(err.response?.data || "Save failed")); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this product? Products with stock history cannot be deleted.")) return;
    try { await api.delete(`/products/${id}/`); await load(); }
    catch (err) { setError(JSON.stringify(err.response?.data || "Delete failed")); }
  }
  return <><div className="page-heading"><div><p className="eyebrow">CATALOGUE</p><h1>Products</h1><p className="muted">Create and maintain your product catalogue.</p></div></div>
    <section className="panel"><h2>{editing ? "Edit product" : "Add a product"}</h2><form className="form-grid" onSubmit={submit}>
      <label>SKU<input name="sku" value={form.sku} onChange={change} required /></label><label>Product name<input name="name" value={form.name} onChange={change} required /></label>
      <label>Category<select name="category" value={form.category} onChange={change} required><option value="">Choose category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Supplier<select name="supplier" value={form.supplier} onChange={change}><option value="">No supplier</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Cost price (₹)<input type="number" min="0" step="0.01" name="cost_price" value={form.cost_price} onChange={change} required /></label>
      <label>Selling price (₹)<input type="number" min="0" step="0.01" name="selling_price" value={form.selling_price} onChange={change} required /></label>
      <label>Opening/current quantity<input type="number" min="0" name="quantity" value={form.quantity} onChange={change} required /></label>
      <label>Reorder level<input type="number" min="0" name="reorder_level" value={form.reorder_level} onChange={change} required /></label>
      <label className="span-two">Description<textarea name="description" value={form.description} onChange={change} /></label>
      {error && <p className="error span-two">{error}</p>}
      <div className="form-actions span-two"><button className="primary">{editing ? "Update product" : "Save product"}</button>{editing && <button type="button" className="secondary" onClick={reset}>Cancel</button>}</div>
    </form></section>
    <section className="panel"><div className="panel-heading"><h2>Product list ({products.length})</h2><input className="search" placeholder="Search SKU or name…" value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="table-wrap"><table><thead><tr><th>SKU</th><th>Name</th><th>Category</th><th>Quantity</th><th>Cost</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {products.map(p => <tr key={p.id}><td>{p.sku}</td><td>{p.name}</td><td>{p.category_name}</td><td>{p.quantity}</td><td>₹{p.cost_price}</td><td><span className={`pill ${p.is_low_stock ? "warning" : "success"}`}>{p.is_low_stock ? "Low stock" : "Healthy"}</span></td><td><button className="table-action" onClick={() => startEdit(p)}>Edit</button><button className="table-action danger-text" onClick={() => remove(p.id)}>Delete</button></td></tr>)}
      </tbody></table>{!products.length && <p className="empty">No products found. Add your first product above.</p>}</div>
    </section></>;
}
