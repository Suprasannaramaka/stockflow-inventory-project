import { useEffect, useState } from "react";
import api from "../api/client";

export default function Directory({ type }) {
  const isCategory = type === "categories";
  const endpoint = `/${type}/`;
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", email: "", phone: "", address: "" });
  const [error, setError] = useState("");
  async function load() { const { data } = await api.get(endpoint); setItems(data); }
  useEffect(() => { load().catch(() => setError("Could not load records.")); }, [type]);
  async function submit(e) {
    e.preventDefault(); setError("");
    try { await api.post(endpoint, form); setForm({ name: "", description: "", email: "", phone: "", address: "" }); await load(); }
    catch (err) { setError(JSON.stringify(err.response?.data || "Save failed")); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this record? It may be in use by products.")) return;
    try { await api.delete(`${endpoint}${id}/`); await load(); }
    catch (err) { setError(JSON.stringify(err.response?.data || "Delete failed")); }
  }
  const title = isCategory ? "Categories" : "Suppliers";
  return <><div className="page-heading"><div><p className="eyebrow">SETTINGS</p><h1>{title}</h1><p className="muted">Maintain your {title.toLowerCase()}.</p></div></div>
    <section className="panel"><h2>Add {isCategory ? "category" : "supplier"}</h2><form className="form-grid" onSubmit={submit}>
      <label>Name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
      {isCategory ? <label>Description<input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label> :
      <><label>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Phone<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label><label className="span-two">Address<input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></label></>}
      {error && <p className="error span-two">{error}</p>}<div className="span-two"><button className="primary">Add {isCategory ? "category" : "supplier"}</button></div>
    </form></section>
    <section className="panel"><h2>Existing {title.toLowerCase()}</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>{isCategory ? "Description" : "Email"}</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>{item.name}</td><td>{isCategory ? item.description : item.email}</td><td><button className="table-action danger-text" onClick={() => remove(item.id)}>Delete</button></td></tr>)}</tbody></table></div></section>
  </>;
}
