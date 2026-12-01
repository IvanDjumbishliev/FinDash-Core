import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { lazy, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { clearSession } from "./api";

const Transactions = lazy(() => import("./pages/Transactions"));
const Promotions = lazy(() => import("./pages/Promotions"));
const GroceryOptimizer = lazy(() => import("./pages/GroceryOptimizer"));

function Logout() {
  const navigate = useNavigate();
  useEffect(() => {
    clearSession();
    navigate("/login", { replace: true });
  }, [navigate]);
  return null;
}

function RegisterAndLogout() {
  useEffect(() => { clearSession(); }, []);
  return <Register />;
}

export default function App() {
  return <BrowserRouter>
    <Routes>
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Home />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/promotions" element={<Promotions />} />
        <Route path="/grocery" element={<GroceryOptimizer />} />
      </Route>
      <Route path="/register" element={<RegisterAndLogout />} />
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>;
}
