import { Cart, Shop, Home, Person } from "../ui.jsx";

/* ---------- footer navigation ---------- */
export default function Nav({ tab, setTab, count }) {
  const B = (id, icon, label) => (
    <button className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{icon}<small>{label}</small></button>
  );
  return (
    <nav className="bnav">
      {B("home", <Home />, "Home")}
      {B("shop", <Shop />, "Shop")}
      {B("cart", <span className="dot-wrap"><Cart />{count > 0 && <em>{count > 99 ? "99+" : count}</em>}</span>, "Cart")}
      {B("profile", <Person />, "Profile")}
    </nav>
  );
}
