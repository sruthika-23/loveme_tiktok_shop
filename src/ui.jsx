import { useState } from "react";
import { fmt, SHOP } from "./data.js";

/* ---------- tiny inline icons ---------- */
export const I = ({ d, size = 22, fill = "none", stroke = "currentColor", sw = 1.8, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{children || <path d={d} />}</svg>
);
export const Back = () => <I d="M15 5l-7 7 7 7" size={24} sw={2.2} />;
export const Search = ({ size = 16 }) => <I size={size}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></I>;
export const Share = () => <I d="M14 4l7 7-7 7v-4c-7 0-10 2-12 6 1-7 4-12 12-12V4z" size={22} />;
export const Cart = ({ size = 22 }) => <I size={size}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12h11L21 7H6" /></I>;
export const More = () => <I size={22} fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></I>;
export const Chev = ({ s = 16 }) => <I d="M9 5l7 7-7 7" size={s} sw={2} />;
export const Bolt = () => <I d="M13 2L4 14h7l-1 8 9-12h-7z" size={13} fill="currentColor" stroke="none" />;
export const Pencil = () => <I d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" size={16} />;
export const Bookmark = () => <I d="M6 3h12v18l-6-4-6 4z" size={20} />;
export const Truck = () => <I size={18}><path d="M2 6h11v10H2zM13 9h5l3 3v4h-8" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></I>;
export const Shield = () => <I size={18}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></I>;
export const Shop = ({ size = 22 }) => <I size={size}><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2" /></I>;
export const Chat = () => <I d="M4 5h16v11H9l-5 4z" size={20} />;
export const Home = () => <I d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" size={22} />;
export const Inbox = () => <I d="M4 5h16v11H9l-5 4z" size={22} />;
export const Person = () => <I size={22} fill="currentColor" stroke="none"><circle cx="12" cy="8" r="4.5" /><path d="M3.5 21c0-5 3.5-7 8.5-7s8.5 2 8.5 7z" /></I>;

/* price: RM small + big integer + small decimals */
export const Price = ({ n, big = 22, small = 12 }) => {
  const [i, d] = fmt(n);
  return <span className="price"><i style={{ fontSize: small }}>RM </i><b style={{ fontSize: small }}>{i}</b><i style={{ fontSize: small }}>.{d}</i></span>;
};


export const Trash = () => <I size={18}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></I>;
export const Check = ({ size = 34 }) => <I size={size} sw={2.4}><path d="M5 12.5l4.5 4.5L19 7.5" /></I>;

/* Official LoveMe logo from lovemeint.com (falls back to the text name if it can't load) */
export function Logo({ h = 28, pill = false }) {
  const [bad, setBad] = useState(false);
  if (bad) return <span className="logo-txt">{SHOP.name}</span>;
  return (
    <span className={"logo" + (pill ? " pill" : "")}>
      <img src={SHOP.logo} alt="LoveMe" style={{ height: h }} onError={() => setBad(true)} />
    </span>
  );
}
