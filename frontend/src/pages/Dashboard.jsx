import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;   
  if (Array.isArray(payload?.items)) return payload.items;  
  return [];
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [low, setLow] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([api.get("/dashboard/"), api.get("/products/?low_stock=true")])
      .then(([a, b]) => {
        if (!active) return;
        setStats(a.data && typeof a.data === "object" ? a.data : null);
        setLow(extractList(b.data));
      })
      .catch(() => {
        if (!active) return;
        setLow([]);
        setError("Could not load dashboard. Check that the backend is running.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading dashboard…</p>;

  const safeLow = Array.isArray(low) ? low : [];

  const cards = [
    ["Products", stats.total_products ?? 0, "Unique product records"],
    ["Units in stock", stats.total_units ?? 0, "Across all products"],
    [
      "Stock value",
      `₹${Number(stats.stock_value ?? 0).toLocaleString("en-IN")}`,
      "At purchase cost",
    ],
    ["Low-stock items", stats.low_stock_count ?? 0, "At or below reorder level"],
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Inventory dashboard</h1>
          <p className="muted">A quick view of your inventory health.</p>
        </div>
        <Link className="button primary" to="/products">
          Manage products
        </Link>
      </div>

      <div className="stats-grid">
        {cards.map(([label, value, hint]) => (
          <article className="stat-card" key={label}>
            <p className="muted">{label}</p>
            <strong>{value}</strong>
            <small className="muted">{hint}</small>
          </article>
        ))}
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Low-stock alerts</h2>
            <p className="muted">Products that reached their reorder level.</p>
          </div>
          <Link to="/products">View all products →</Link>
        </div>

        {safeLow.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Available</th>
                  <th>Reorder level</th>
                </tr>
              </thead>
              <tbody>
                {safeLow.slice(0, 8).map((p) => (
                  <tr key={p.id}>
                    <td>{p.sku}</td>
                    <td>{p.name}</td>
                    <td>
                      <span className="pill warning">{p.quantity}</span>
                    </td>
                    <td>{p.reorder_level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">No low-stock products. Nice work!</p>
        )}
      </section>
    </>
  );
}