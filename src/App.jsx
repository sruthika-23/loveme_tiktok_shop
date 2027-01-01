import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { fetchWhoAmI } from "./whoami.js";
import { useStore } from "./store.jsx";
import Nav from "./components/Nav.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Cart from "./pages/Cart.jsx";
import Profile from "./pages/Profile.jsx";
import Product from "./pages/Product.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import { useCategories } from "./category.js";

const readToken = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token") || null;
  } catch {
    return null;
  }
};

/* logged-out pages only (login, signup) */
function PublicOnly({ authed }) {
  const { state } = useLocation();
  return authed ? <Navigate to={state?.from || "/home"} replace /> : <Outlet />;
}

/* logged-in pages; also shares the whoami data with them */
function Private({ authed, context }) {
  const { pathname, search } = useLocation();
  return authed ? <Outlet context={context} /> : <Navigate to="/login" replace state={{ from: pathname + search }} />;
}

/* pages with the bottom navigation */
function Tabs({ context }) {
  const { count } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [toast, setToast] = useState("");
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 1500); };
  return (
    <>
      <Outlet context={{ ...context, say }} />
      <Nav tab={pathname.split("/")[1] === "categories" ? "shop" : pathname.split("/")[1]} setTab={(t) => navigate(t === "shop" ? "/categories" : `/${t}`)} count={count} />
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

function ProductRoute() {
  const { segment } = useParams();
  const { categories, status } = useCategories();
  const normalized = String(segment || "").toLowerCase();
  const category = categories.find((item) =>
    item.name.toLowerCase() === normalized
  );

  if (normalized === "all") return <Shop categoryId="0" categoryName="All" />;
  if (category) return <Shop categoryId={category.id} categoryName={category.name} />;
  if (/^\d+$/.test(normalized)) return <Product />;
  if (status === "Loading categories…") return <div className="screen"><div className="cempty">Loading categories…</div></div>;
  return <Product />;
}

export default function App() {
  const { account, syncItems } = useStore();
  const token = readToken();
  const authed = !!(account && token);

  const [user, setUser] = useState(null);
  const [whoamiLoading, setWhoamiLoading] = useState(false);

  // re-check the token when it changes in another tab
  const [, setTick] = useState(0);
  useEffect(() => {
    const sync = () => setTick((n) => n + 1);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  useEffect(() => {
    setUser(null);
    if (!account?.email || !token) { setWhoamiLoading(false); return; }
    let active = true;
    setWhoamiLoading(true);
    fetchWhoAmI(token)
      .then((u) => { if (active) setUser(u); })
      .catch((err) => console.error("whoami failed:", err))
      .finally(() => { if (active) setWhoamiLoading(false); });
    return () => { active = false; };
  }, [token, account?.email]);

  useEffect(() => {
    if (!user?.cart) return;
    syncItems(user.cart.items.map((it) => ({
      key: String(it.tokId || it.proId),
      pid: it.proId,
      tokId: it.tokId,
      vid: null,
      name: it.name,
      image: it.image,
      price: it.price,
      qty: it.qty,
      was: null,
    })));
  }, [user?.cart]);

  const reloadWhoami = (params, onError) => {
    if (!account?.email || !token) return;
    return fetchWhoAmI(token, params)
      .then((u) => setUser(u))
      .catch((err) => {
        console.error("whoami failed:", err);
        onError?.(err);
      });
  };

  const context = { user, loading: whoamiLoading, reloadWhoami };

  return (
    <div className="stage">
      <div className="phone">
        <Routes>
          <Route element={<PublicOnly authed={authed} />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
          <Route element={<Private authed={authed} context={context} />}>
            <Route element={<Tabs context={context} />}>
              <Route path="/home" element={<Home />} />
              <Route path="/shop" element={<Shop showFolders />} />
              <Route path="/categories" element={<Shop showFolders />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="/product/:segment" element={<ProductRoute />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
          </Route>
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </div>
    </div>
  );
}
