import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Directory from "./pages/Directory";
import Movements from "./pages/Movements";

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/categories" element={<Directory type="categories" />} />
        <Route path="/suppliers" element={<Directory type="suppliers" />} />
        <Route path="/movements" element={<Movements />} />
      </Route>
    </Route>
  </Routes>;
}
