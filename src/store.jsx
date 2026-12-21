import { createContext, useContext, useEffect, useState } from "react";

/* Pure front-end store: lives in React state, mirrored to the browser's
   localStorage so a refresh doesn't empty the cart. Nothing goes to a server. */
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export const money = (n) => `RM${n.toFixed(2)}`;
export const STEPS = ["Order placed", "Payment confirmed", "Packed", "Ready for delivery", "Out for delivery", "Delivered"];
export const METHODS = [
  { id: "card", label: "Credit / Debit card", icon: "💳" },
  { id: "fpx", label: "Online banking (FPX)", icon: "🏦" },
  { id: "ewallet", label: "E-wallet (TNG / GrabPay)", icon: "📱" },
  { id: "cod", label: "Cash on delivery", icon: "💵" },
];

const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const loadObj = (k, def) => { try { return { ...def, ...JSON.parse(localStorage.getItem(k)) }; } catch { return def; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function StoreProvider({ children }) {
  const [items, setItems] = useState(() => load("lm_cart"));
  const [orders, setOrders] = useState(() => load("lm_orders"));
  const [profile, setProfile] = useState(() => loadObj("lm_profile", { name: "", phone: "", address: "" }));
  const [auth, setAuth] = useState(() => loadObj("lm_auth", {}));
  useEffect(() => save("lm_profile", profile), [profile]);
  useEffect(() => save("lm_cart", items), [items]);
  useEffect(() => save("lm_orders", orders), [orders]);
  useEffect(() => save("lm_auth", auth), [auth]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  const addItem = (item, qty = 1) =>
    setItems((cur) =>
      cur.some((i) => i.key === item.key)
        ? cur.map((i) => (i.key === item.key ? { ...i, qty: i.qty + qty } : i))
        : [...cur, { ...item, qty }]
    );
  const setQty = (key, qty) => setItems((cur) => cur.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)));
  const remove = (key) => setItems((cur) => cur.filter((i) => i.key !== key));

  const placeOrder = ({ address, method }) => {
    const id = "LM" + Date.now().toString().slice(-8);
    setOrders((o) => [{ id, items, total, count, address, method, paid: method !== "cod", step: 3, date: new Date().toLocaleString() }, ...o]);
    setItems([]);
    return id;
  };
  const advance = (id) => setOrders((o) => o.map((x) => (x.id === id && x.step < STEPS.length - 1 ? { ...x, step: x.step + 1 } : x)));

  const account = auth.email ? { email: auth.email } : null;
  const login = (email) => {
    const cleanEmail = email.trim().toLowerCase();
    setAuth({ email: cleanEmail });
  };
  const logout = () => setAuth({});

  return <Ctx.Provider value={{ profile, setProfile, account, login, logout, items, orders, count, total, addItem, setQty, remove, placeOrder, advance }}>{children}</Ctx.Provider>;
}
