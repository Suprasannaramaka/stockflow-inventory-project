import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate("/login"); }
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand">▦ StockFlow</div>
      <p className="muted small">INVENTORY WORKSPACE</p>
      <nav>
        <NavLink to="/">Overview</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/suppliers">Suppliers</NavLink>
        <NavLink to="/movements">Stock movements</NavLink>
      </nav>
      <div className="side-bottom"><span className="muted small">{user}</span><button className="secondary full" onClick={signOut}>Sign out</button></div>
    </aside>
    <main className="main"><header className="topbar"><div><span className="muted">Workspace / </span>Inventory</div><span className="avatar">{user?.[0]?.toUpperCase()}</span></header><section className="content"><Outlet /></section></main>
  </div>;
}
