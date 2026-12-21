import { useState } from "react";
import { SHOP, PRODUCTS, pct } from "./data.js";
import { I, Logo, Back, Share, Cart, More, Chev, Bolt, Pencil, Bookmark, Truck, Shield, Price } from "./ui.jsx";
import { useStore } from "./store.jsx";
import { Nav, HomeScreen, ShopScreen, CartScreen, Checkout, Success, OrderCard } from "./screens.jsx";

/* ================= LOGIN ================= */
const EMAIL_KEY = "loveme_email";
const savedEmail = () => {
  try { return localStorage.getItem(EMAIL_KEY) || ""; } catch { return ""; }
};

function LoginScreen() {
  const { login } = useStore();
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(() => !!savedEmail());
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError("");
    try {
      if (remember) localStorage.setItem(EMAIL_KEY, cleanEmail);
      else localStorage.removeItem(EMAIL_KEY);
    } catch { /* storage blocked */ }
    login(cleanEmail, remember);
  };

  // Replace with real routes / OAuth redirects once they exist
  const notReady = (what) => () => setError(`${what} isn't set up yet.`);

  return (
    <div className="screen lm-login">
      <style>{loginCss}</style>
      <header className="lm-arch"><Logo h={48} /></header>

      <form className="lm-form" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>
        <p className="lm-sub">Log in to see your profile and orders.</p>

        <label htmlFor="login-email">Email address</label>
        <input id="login-email" className="lm-inp" type="email" autoComplete="email" placeholder="you@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)} />

        <label htmlFor="login-password">Password</label>
        <div className="lm-pass">
          <input id="login-password" className="lm-inp" type={show ? "text" : "password"} autoComplete="current-password"
            placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="lm-link" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>

        <div className="lm-row">
          <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
          <button type="button" className="lm-link" onClick={notReady("Password reset")}>Forgot password?</button>
        </div>

        <div className="lm-err" role="alert">{error}</div>
        <button className="lm-submit" type="submit">Log in</button>

        
        <p className="lm-join">New to LoveMe? <button type="button" className="lm-link" onClick={notReady("Sign-up")}>Create an account</button></p>
      </form>
    </div>
  );
}

const loginCss = `
.lm-login{overflow-y:auto;background:#fff;color:#2e1a47}
.lm-login *{box-sizing:border-box;margin:0}
.lm-arch{flex-shrink:0;margin:16px 16px 0;height:180px;border-radius:999px 999px 20px 20px;
  background:linear-gradient(#e6d8f6,#f8f4fd);display:grid;place-items:center}
.lm-form{display:flex;flex-direction:column;flex-shrink:0;padding:24px 28px 32px}
.lm-form h1{font:700 30px/1.2 'Playfair Display',serif;color:#56288c}
.lm-form .lm-sub{color:#6f5c87;font-size:14px;margin:6px 0 20px}
.lm-form label{font-size:14px;font-weight:500;margin-bottom:6px}
.lm-form .lm-inp{width:100%;height:44px;padding:0 14px;margin-bottom:12px;font:inherit;font-size:14px;color:inherit;
  background:#f7f4fb;border:1.5px solid transparent;border-radius:12px;outline:none}
.lm-form .lm-inp:focus{background:#fff;border-color:#6b3fa0}
.lm-pass{position:relative}
.lm-form .lm-pass .lm-inp{padding-right:72px}
.lm-pass .lm-link{position:absolute;right:14px;top:5px}
.lm-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.lm-form .lm-row label{display:flex;align-items:center;gap:8px;margin:0}
.lm-row input{width:18px;height:18px;accent-color:#6b3fa0}
.lm-link{border:0;background:none;padding:6px 0;color:#6b3fa0;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.lm-err{color:#b3261e;font-size:13px;min-height:24px;padding-top:4px}
.lm-submit{height:52px;border:0;border-radius:999px;background:#6b3fa0;color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer}
.lm-or{display:flex;align-items:center;gap:12px;color:#6f5c87;font-size:13px;padding:16px 0}
.lm-or::before,.lm-or::after{content:"";flex:1;height:1px;background:#e3d9f0}
.lm-social{display:flex;align-items:center;justify-content:center;gap:10px;height:48px;margin-bottom:10px;
  border:1.5px solid #d9cbee;border-radius:999px;background:#fff;color:#2e1a47;font:inherit;font-size:15px;font-weight:500;cursor:pointer}
.lm-join{text-align:center;font-size:14px}
`;

/* ================= PROFILE: name, contact, address + orders ================= */
function Profile({ goShop }) {
  const { profile, setProfile, orders, account, logout } = useStore();
  const empty = !profile.name && !profile.phone && !profile.address;
  const [edit, setEdit] = useState(false);
  const [d, setD] = useState(profile);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const save = () => { setProfile({ name: d.name.trim(), phone: d.phone.trim(), address: d.address.trim() }); setEdit(false); };
  const initials = (profile.name || "LoveMe").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const showForm = edit || empty;

  return (
    <div className="screen profile">
      <div className="scroll">
        <div className="pf-head">
          <div className="pf-av">{initials}</div>
          <div>
            <h1>{profile.name || "Welcome"}</h1>
            <small>{account.email}</small>
          </div>
        </div>

        <div className="pf-card pf-account">
          <div className="pf-top"><h3>My account</h3></div>
          <div className="pf-row">
            <I size={18}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></I>
            <div><label>Email</label>{account.email}</div>
          </div>
          <button className="pf-logout" onClick={logout}>Log out</button>
        </div>

        <div className="pf-card">
          <div className="pf-top">
            <h3>My details</h3>
            {!showForm && <button className="pf-edit" onClick={() => { setD(profile); setEdit(true); }}>Edit</button>}
          </div>
          {showForm ? (
            <>
              <input className="inp" placeholder="Full name" value={d.name} onChange={set("name")} />
              <input className="inp" inputMode="tel" placeholder="Contact number" value={d.phone} onChange={set("phone")} />
              <textarea className="inp" placeholder="Delivery address" value={d.address} onChange={set("address")} />
              <div className="s-actions">
                {!empty && <button className="s-add ghost" onClick={() => setEdit(false)}>Cancel</button>}
                <button className="s-add" onClick={save}>Save details</button>
              </div>
            </>
          ) : (
            <>
              <div className="pf-row">
                <I size={18}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" /></I>
                <div><label>Name</label>{profile.name || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></I>
                <div><label>Contact</label>{profile.phone || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></I>
                <div><label>Address</label>{profile.address || <span className="nil">Not added</span>}</div>
              </div>
            </>
          )}
        </div>

        <div className="pf-title">My orders <small>{orders.length} {orders.length === 1 ? "order" : "orders"}</small></div>
        {orders.length ? orders.map((o) => <OrderCard key={o.id} o={o} />) : (
          <div className="pf-empty">
            <I size={40}><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2" /></I>
            You haven't placed any orders yet.
            <button className="cbtn" onClick={goShop}>Start shopping</button>
          </div>
        )}
        <div className="pf-pad" />
      </div>
    </div>
  );
}

/* ================= SHARE MENU (Amazon / Flipkart style) ================= */
function ShareMenu({ product, close }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const text = `${product.title} - ${SHOP.name}`;
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  const canNative = typeof navigator !== "undefined" && !!navigator.share;
  const opts = [
    { id: "wa", label: "WhatsApp", c: "#25D366", ch: "W", href: `https://wa.me/?text=${t}%20${u}` },
    { id: "fb", label: "Facebook", c: "#1877F2", ch: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "x", label: "X", c: "#111", ch: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: "pin", label: "Pinterest", c: "#E60023", ch: "P", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
    { id: "tg", label: "Telegram", c: "#229ED9", ch: "T", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "mail", label: "Email", c: "#6b6b7b", ch: "@", href: `mailto:?subject=${t}&body=${u}` },
  ];
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    setCopied(true); setTimeout(() => { setCopied(false); close(); }, 900);
  };
  return (
    <>
      <div className="sm-back" onClick={close} />
      <div className="sharemenu" role="menu">
        {canNative && (
          <button onClick={() => { navigator.share({ title: product.title, text, url }).catch(() => {}); close(); }}>
            <i style={{ background: "var(--pri)" }}>↗</i>More apps…
          </button>
        )}
        {opts.map((o) => (
          <a key={o.id} href={o.href} target="_blank" rel="noreferrer" onClick={close}>
            <i style={{ background: o.c }}>{o.ch}</i>{o.label}
          </a>
        ))}
        <button onClick={copy}><i style={{ background: "#8a8a99" }}>⧉</i>{copied ? "Link copied ✓" : "Copy Link"}</button>
      </div>
    </>
  );
}

/* ================= PRODUCT (page 2 of layout PDF) ================= */
function Product({ product, initialVar, back, openCart, viewProducts }) {
  const vars = product.variations;
  const sel = vars ? initialVar || "toner" : null;
  const { count, addItem } = useStore();
  const [toast, setToast] = useState("");
  const [share, setShare] = useState(false);

  const v = vars?.find((x) => x.id === sel);
  const make = () => v
    ? { key: `${product.id}:${v.id}`, pid: product.id, vid: v.id, name: v.name, image: v.image, price: v.price, was: v.was }
    : { key: product.id, pid: product.id, vid: null, name: product.title, image: product.hero, price: product.fromPrice, was: null };
  // Add to cart ONLY adds the item - no sheet, no checkout, no navigation
  const addToCart = () => {
    addItem(make(), 1); setToast("Added to cart"); setTimeout(() => setToast(""), 1500);
  };

  return (
    <div className="screen product">
      <header className="ptop">
        <button onClick={back} aria-label="Back"><Back /></button>
        <div className="ptitle"><Logo h={28} /></div>
        <button onClick={() => setShare((s) => !s)} aria-label="Share"><Share /></button>
        <button className="cartb" onClick={openCart}><Cart />{count > 0 && <em>{count}</em>}</button>
      </header>
      {share && <ShareMenu product={product} close={() => setShare(false)} />}

      <div className="scroll">
        <div className="hero">
          <img src={product.hero} alt={product.title} />
          <span className="recent">Recently viewed</span>
          <span className="live"><i><b /><b /><b /></i>LIVE</span>
          <span className="pen"><Pencil /></span>
          <span className="count">1/{vars ? vars.length : 1}</span>
        </div>

        <div className="flashbar">
          <div className="from">From <Price n={product.fromPrice} big={26} small={14} /></div>
          <div className="seller"><Bolt /> Seller Flash Sale<small>Ends in 1 day</small></div>
        </div>

        <div className="row voucher"><span><i className="vi">🎟</i> Buy RM240, get 12% off</span><span className="save">Save 8% with bonus</span><Chev s={14} /></div>

        <div className="titlebox">
          <h2><span className="star">Star Shop</span> {product.title}</h2>
          <Bookmark />
        </div>
        <div className="rating"><span className="st">★</span> <b>{product.rating}</b> <u>({product.reviews})</u> <span className="sold">{product.sold} sold</span></div>

        <div className="row ship">
          <Truck />
          <div></div>
        </div>
      </div>

      <footer className="pbar">
        <button className="addb" onClick={addToCart}><Cart size={18} /> Add to cart</button>
        <button className="buyb" onClick={viewProducts}>View product</button>
      </footer>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [sub, setSub] = useState(null); // product | checkout | success | orders
  const [toast, setToast] = useState("");
  const { count, account } = useStore();
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 1500); };
  const goTab = (t) => { setSub(null); setTab(t); };
  const openProduct = (pid, vid) => setSub({ name: "product", pid, vid });

  let body;
  if (!account) {
    body = <LoginScreen />;
  } else if (sub?.name === "product") {
    const product = PRODUCTS.find((p) => p.id === sub.pid);
    body = <Product key={sub.pid + sub.vid} product={product} initialVar={sub.vid} back={() => setSub(null)}
      openCart={() => goTab("cart")} viewProducts={() => goTab("shop")} />;
  } else if (sub?.name === "checkout") {
    body = <Checkout back={() => setSub(null)} done={(id) => setSub({ name: "success", id })} />;
  } else if (sub?.name === "success") {
    body = <Success id={sub.id} viewOrders={() => goTab("profile")} keepShopping={() => goTab("home")} />;
  } else {
    body = (
      <>
        {tab === "home" && <HomeScreen openProduct={openProduct} openCart={() => goTab("cart")} />}
        {tab === "shop" && <ShopScreen openProduct={openProduct} say={say} />}
        {tab === "cart" && <CartScreen openProduct={openProduct} checkout={() => setSub({ name: "checkout" })} goShop={() => goTab("shop")} />}
        {tab === "profile" && <Profile goShop={() => goTab("shop")} />}
        <Nav tab={tab} setTab={goTab} count={count} />
      </>
    );
  }
  return (
    <div className="stage">
      <div className="phone">{body}{account && toast && !sub && <div className="toast">{toast}</div>}</div>
    </div>
  );
}