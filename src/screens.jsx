import { useEffect, useRef, useState } from "react";
import { SHOP, CATEGORIES, PRODUCTS, VARIATIONS, BANNERS, pct } from "./data.js";
import { I, Logo, Back, Cart, Shop, Home, Person, Search, Price, Trash, Check } from "./ui.jsx";
import { useStore, money, STEPS, METHODS } from "./store.jsx";

const FALLBACK = `${import.meta.env.BASE_URL}assets/tile_set.jpg`;
const Qty = ({ qty, setQty }) => (
  <div className="stepper">
    <button onClick={() => setQty(qty - 1)} disabled={qty === 1}>−</button>
    <span>{qty}</span>
    <button onClick={() => setQty(qty + 1)}>+</button>
  </div>
);
const Top = ({ title, back }) => (
  <header className="sub">
    {back ? <button onClick={back} aria-label="Back"><Back /></button> : <span />}
    <h2>{title}</h2>
    <span />
  </header>
);

/* ---------- footer navigation ---------- */
export function Nav({ tab, setTab, count }) {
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

/* ---------- sliding banners ---------- */
function Banners({ onOpen }) {
  const n = BANNERS.length;
  const [i, setI] = useState(0);
  const x0 = useRef(null);
  const hold = useRef(false);
  useEffect(() => {
    const t = setInterval(() => !hold.current && setI((v) => (v + 1) % n), 3500);
    return () => clearInterval(t);
  }, [n]);
  return (
    <div className="banners"
      onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)}
      onTouchStart={(e) => { hold.current = true; x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        hold.current = false;
        const d = e.changedTouches[0].clientX - x0.current;
        if (Math.abs(d) > 40) setI((v) => (v + (d < 0 ? 1 : -1) + n) % n);
      }}>
      <div className="b-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {BANNERS.map((b) => (
          <button key={b.id} className="b-slide" onClick={() => onOpen(b)}>
            <img src={b.image} alt={b.title} />
            <div className="b-txt"><small>{b.tag}</small><h3>{b.title}</h3><span>{b.sub}</span></div>
          </button>
        ))}
      </div>
      <div className="b-dots">{BANNERS.map((b, k) => <i key={b.id} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>
    </div>
  );
}

/* ---------- category chips + product tiles (shared by Home & Profile) ---------- */
export function CatTiles({ openProduct }) {
  const [cat, setCat] = useState("all");
  const list = PRODUCTS.filter((p) => cat === "all" || p.category === cat);
  return (
    <>
      <div className="cat-chips">
        {CATEGORIES.map((c) => <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>
      <div className="tiles">
        {list.map((p) => (
          <button className="tile" key={p.id} onClick={() => openProduct(p.id)}>
            <img src={p.tileImage} alt={p.title} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }} />
            <div className="tile-badges"><span className="b1">XTRA<br />Free Shipping*</span><span className="b2">EXTRA<br />Voucher</span><span className="b3">Save with<br />Bonus</span></div>
            <p>{p.tileTitle}</p>
            <div className="tp">{p.variations ? "From " : ""}<Price n={p.fromPrice} big={14} small={10} /></div>
          </button>
        ))}
        {!list.length && <p className="empty">No products in this category yet.</p>}
      </div>
    </>
  );
}

/* ================= HOME ================= */
export function HomeScreen({ openProduct, openCart }) {
  const { count } = useStore();
  return (
    <div className="screen">
      <div className="scroll">
        <div className="hbanner">
          <Banners onOpen={(b) => openProduct(b.pid, b.vid)} />
          <div className="b-top">
            <b><Logo h={30} pill /></b>
            <span className="b-ic"><Search size={20} /></span>
            <button className="b-ic cartb" onClick={openCart} aria-label="Cart"><Cart size={20} />{count > 0 && <em>{count}</em>}</button>
          </div>
        </div>
        <CatTiles openProduct={openProduct} />
      </div>
    </div>
  );
}

/* ================= SHOP ================= */
export const CARDS = [
  ...VARIATIONS.map((v) => ({ key: `prestige-set:${v.id}`, pid: "prestige-set", vid: v.id, name: v.name, image: v.image, price: v.price, was: v.was })),
  ...PRODUCTS.filter((p) => !p.variations).map((p) => ({ key: p.id, pid: p.id, vid: null, name: p.title, image: p.hero, price: p.fromPrice, was: null })),
];

export function ShopScreen({ openProduct, say }) {
  const { addItem } = useStore();
  const [q, setQ] = useState("");
  const list = CARDS.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="screen">
      <div className="sh-top"><div className="spill"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" /></div></div>
      <div className="scroll">
        <div className="pgrid">
          {list.map((c) => (
            <div className="pcard" key={c.key}>
              <button onClick={() => openProduct(c.pid, c.vid)}>
                <img src={c.image} alt={c.name} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }} />
                <div className="pi">
                  <p>{c.name}</p>
                  <div className="pr"><Price n={c.price} big={17} small={11} />{c.was && <s>RM{c.was}</s>}</div>
                </div>
              </button>
              <button className="add" onClick={() => { addItem(c, 1); say("Added to cart"); }}>Add to cart</button>
            </div>
          ))}
          {!list.length && <p className="empty">No products match “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}

/* ================= CART ================= */
export function CartScreen({ openProduct, checkout, goShop }) {
  const { items, count, total, setQty, remove } = useStore();
  return (
    <div className="screen">
      <Top title={`Cart (${count})`} />
      {!items.length ? (
        <div className="cempty"><Cart size={54} /><div>Your cart is empty</div><button className="cbtn" onClick={goShop}>Go shopping</button></div>
      ) : (
        <>
          <div className="scroll">
            {items.map((it) => (
              <div className="citem" key={it.key}>
                <img src={it.image} alt="" onClick={() => openProduct(it.pid, it.vid)} />
                <div className="ci">
                  <div className="nm">{it.name}</div>
                  <div className="row2">
                    <span className="pk"><Price n={it.price} big={16} small={11} />{it.was && <s>RM{it.was}</s>}</span>
                    <Qty qty={it.qty} setQty={(q) => setQty(it.key, q)} />
                  </div>
                </div>
                <button className="rm" onClick={() => remove(it.key)} aria-label="Remove"><Trash /></button>
              </div>
            ))}
            <div className="cpad" />
          </div>
          <div className="cbar">
            <div className="tot">Total<Price n={total} big={20} small={12} /></div>
            <button className="cbtn" onClick={checkout}>Checkout ({count})</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ================= CHECKOUT + PAYMENT SIMULATION ================= */
function PayModal({ method, amount, onSuccess, onCancel }) {
  const [stage, setStage] = useState("form");
  const [f, setF] = useState({ num: "", exp: "", cvv: "", bank: "Maybank" });
  const [err, setErr] = useState("");
  useEffect(() => {
    if (stage === "processing") { const t = setTimeout(() => setStage("success"), 2200); return () => clearTimeout(t); }
    if (stage === "success") { const t = setTimeout(onSuccess, 1400); return () => clearTimeout(t); }
  }, [stage]); // eslint-disable-line
  const pay = () => {
    if (method === "card" && (f.num.replace(/\s/g, "").length < 16 || !/^\d\d\/\d\d$/.test(f.exp) || f.cvv.length < 3)) {
      setErr("Enter a 16-digit card number, expiry as MM/YY and a 3-digit CVV (any test values work).");
      return;
    }
    setErr(""); setStage("processing");
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const label = METHODS.find((m) => m.id === method).label;
  return (
    <div className="overlay pay" onClick={stage === "form" ? onCancel : undefined}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        {stage === "form" && (
          <>
            <button className="sx" onClick={onCancel}>✕</button>
            <h3>{label}</h3>
            <div className="amt">{money(amount)}</div>
            {method === "card" && (
              <>
                <input className="inp" inputMode="numeric" placeholder="Card number" maxLength={19} value={f.num}
                  onChange={(e) => setF({ ...f, num: e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim() })} />
                <div className="two">
                  <input className="inp" placeholder="MM/YY" maxLength={5} value={f.exp}
                    onChange={(e) => setF({ ...f, exp: e.target.value.replace(/[^\d/]/g, "") })} />
                  <input className="inp" inputMode="numeric" placeholder="CVV" maxLength={3} value={f.cvv}
                    onChange={(e) => setF({ ...f, cvv: e.target.value.replace(/\D/g, "") })} />
                </div>
              </>
            )}
            {method === "fpx" && (
              <select className="inp" value={f.bank} onChange={set("bank")}>
                {["Maybank", "CIMB Clicks", "Public Bank", "RHB", "Hong Leong"].map((b) => <option key={b}>{b}</option>)}
              </select>
            )}
            {method === "ewallet" && (
              <select className="inp" value={f.bank} onChange={set("bank")}>
                {["Touch 'n Go eWallet", "GrabPay", "Boost"].map((b) => <option key={b}>{b}</option>)}
              </select>
            )}
            {err && <div className="err">{err}</div>}
            <button className="s-add" onClick={pay}>Pay {money(amount)}</button>
            <div className="note">Demo only: no real payment is made.</div>
          </>
        )}
        {stage === "processing" && <div className="pc"><div className="spin" />Processing payment…<br /><small>Please don't close this screen</small></div>}
        {stage === "success" && <div className="pc"><div className="okc"><Check /></div>Payment successful<br /><small>{money(amount)} paid</small></div>}
      </div>
    </div>
  );
}

export function Checkout({ back, done }) {
  const { items, total, placeOrder, profile, setProfile } = useStore();
  const [f, setF] = useState({ name: profile.name, phone: profile.phone, address: profile.address });
  const [method, setMethod] = useState("card");
  const [err, setErr] = useState("");
  const [pay, setPay] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const finish = () => {
    if (!profile.name && !profile.phone && !profile.address) setProfile(f);
    done(placeOrder({ address: f, method }));
  };
  const submit = () => {
    if (!f.name.trim() || !/^[0-9+\s-]{8,}$/.test(f.phone.trim()) || !f.address.trim()) {
      setErr("Please enter your name, a valid phone number and your address.");
      return;
    }
    setErr("");
    method === "cod" ? finish() : setPay(true);
  };
  if (!items.length) return <div className="screen"><Top title="Checkout" back={back} /><div className="cempty">Nothing to check out.</div></div>;
  return (
    <div className="screen">
      <Top title="Checkout" back={back} />
      <div className="scroll">
        <div className="card">
          <h3>Delivery address</h3>
          <input className="inp" placeholder="Full name" value={f.name} onChange={set("name")} />
          <input className="inp" inputMode="tel" placeholder="Phone number" value={f.phone} onChange={set("phone")} />
          <textarea className="inp" placeholder="Address" value={f.address} onChange={set("address")} />
          {err && <div className="err">{err}</div>}
        </div>
        <div className="card">
          <h3>Items ({items.length})</h3>
          {items.map((it) => (
            <div className="mini-it" key={it.key}><img src={it.image} alt="" /><span>{it.name}</span><b>×{it.qty}</b></div>
          ))}
        </div>
        <div className="card">
          <h3>Payment method</h3>
          {METHODS.map((m) => (
            <button key={m.id} className={"meth" + (method === m.id ? " on" : "")} onClick={() => setMethod(m.id)}>
              <i>{m.icon}</i><span>{m.label}</span><u />
            </button>
          ))}
        </div>
        <div className="card">
          <div className="sumrow"><span>Subtotal</span><span>{money(total)}</span></div>
          <div className="sumrow"><span>Shipping</span><span>Free</span></div>
          <div className="sumrow t"><span>Total</span><span>{money(total)}</span></div>
        </div>
      </div>
      <div className="fbar"><button className="s-add" onClick={submit}>{method === "cod" ? "Place order" : `Pay ${money(total)}`}</button></div>
      {pay && <PayModal method={method} amount={total} onSuccess={finish} onCancel={() => setPay(false)} />}
    </div>
  );
}

/* ================= ORDER SUCCESS + ORDERS ================= */
export function Success({ id, viewOrders, keepShopping }) {
  return (
    <div className="screen">
      <div className="cempty">
        <div className="okc"><Check /></div>
        <b style={{ color: "#fff", fontSize: 18 }}>Order placed!</b>
        <div>Order #{id}</div>
        <span className="stat">Ready for delivery</span>
        <button className="cbtn" onClick={viewOrders}>View orders</button>
        <button className="cbtn ghost" onClick={keepShopping}>Continue shopping</button>
      </div>
    </div>
  );
}

export function OrderCard({ o }) {
  const { advance } = useStore();
  return (
    <div className="card ocard">
      <div className="oh"><span>#{o.id}</span><span>{o.date}</span></div>
      <span className="stat">{STEPS[o.step]}</span>
      {o.items.map((it) => (
        <div className="mini-it" key={it.key}><img src={it.image} alt="" /><span>{it.name}</span><b>×{it.qty}</b></div>
      ))}
      <div className="sumrow t"><span>{o.paid ? "Paid" : "Pay on delivery"} · {METHODS.find((m) => m.id === o.method).label}</span><span>{money(o.total)}</span></div>
      <div className="oh" style={{ marginTop: 6 }}>Deliver to: {o.address.name}, {o.address.address}</div>
      <div className="tl">
        {STEPS.map((s, i) => (
          <div key={s} className={i < o.step ? "done" : i === o.step ? "cur" : ""}>{i === 1 && !o.paid ? "Order confirmed" : s}</div>
        ))}
      </div>
      {o.step < STEPS.length - 1 && <button className="s-add ghost" onClick={() => advance(o.id)}>Simulate next step</button>}
    </div>
  );
}
