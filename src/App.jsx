import { useEffect, useState } from "react";
import { fetchWhoAmI } from "./whoami.js";
import { FcGoogle } from "react-icons/fc";
import { FaTiktok } from "react-icons/fa6";
import { SHOP, PRODUCTS, pct } from "./data.js";
import { I, Logo, Back, Share, Cart, More, Chev, Bolt, Pencil, Bookmark, Truck, Shield, Price } from "./ui.jsx";
import { addToServerCart } from "./cartApi.js";
import { useStore, money } from "./store.jsx";
import { Nav, HomeScreen, ShopScreen, CartScreen, Checkout, Success, OrderCard } from "./screens.jsx";

/* ================= LOGIN ================= */
const savedEmail = () => { try { return localStorage.getItem("loveme_email") || ""; } catch { return ""; } };
const readToken = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token") || null;
  } catch {
    return null;
  }
};
const SOCIAL_ACCOUNTS = {
  google: ["abc@gmail.com", "loveme@gmail.com", "xyz@example.com"],
  tiktok: ["abc.beauty@tiktok.com", "loveme.fan@tiktok.com", "xyz.shop@tiktok.com"],
};

function LoginScreen({ onSignup }) {
  const { login } = useStore();
  const [email, setEmail] = useState(savedEmail);
  const [remember, setRemember] = useState(() => !!savedEmail());
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [provider, setProvider] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setMsg("Enter a valid email address.");
    if (!password) return setMsg("Enter your password.");
    setMsg("Logging in…");
    try {
      const res = await fetch("https://lovemeint.com/api/auth.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login_module: 1, email: email.trim(), password, rememberme: remember ? 1 : 0 }),
      });
      const data = await res.json();
      if (!data.ok || !data.token) return setMsg("This email or password is not allowed to log in.");
      localStorage.removeItem("loveme_token");
      sessionStorage.removeItem("loveme_token");
      (remember ? localStorage : sessionStorage).setItem("loveme_token", data.token);
    } catch {
      return setMsg("Couldn't reach the server. Check your connection and try again.");
    }
    try {
      if (remember) localStorage.setItem("loveme_email", email.trim());
      else localStorage.removeItem("loveme_email");
    } catch { /* storage blocked */ }
    login(email.trim());
  };

  return (
    <div className="screen auth">
      <header className="au-arch"><Logo h={44} /></header>
      <form className="au-form" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>
        <p className="au-sub">Log in to see your profile and orders.</p>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <div className="au-pass">
          <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>
        <div className="au-row">
          <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
          <button type="button" onClick={() => setMsg("Password reset isn't set up yet.")}>Forgot password?</button>
        </div>
        <div className="au-err" role="alert">{msg}</div>
        <button className="au-main" type="submit">Log in</button>
        <button className="au-social" type="button" onClick={() => setMsg("Google login isn't available yet.")}>
          <FcGoogle size={18} />Continue with Google
        </button>
        <button className="au-social" type="button" onClick={() => setMsg("TikTok login isn't available yet.")}>
          <FaTiktok size={16} />Continue with TikTok
        </button>
        <p className="au-join">New to LoveMe? <button type="button" onClick={onSignup}>Create an account</button></p>
      </form>
      {provider && (
        <div className="au-chooser" role="dialog" aria-modal="true" aria-labelledby="chooser-title">
          <button className="au-chooser-back" type="button" aria-label="Close" onClick={() => setProvider(null)} />
          <div className="au-chooser-sheet">
            <div className="au-chooser-top">
              <div>{provider === "google" ? <FcGoogle size={22} /> : <FaTiktok size={20} />}</div>
              <h2 id="chooser-title">Choose an account</h2>
              <button type="button" aria-label="Close" onClick={() => setProvider(null)}>×</button>
            </div>
            <p>Choose an example account to continue with {provider === "google" ? "Google" : "TikTok"}.</p>
            {SOCIAL_ACCOUNTS[provider].map((account, i) => (
              <button className="au-account" key={account} type="button" onClick={() => login(account)}>
                <span>{account.slice(0, 1).toUpperCase()}</span>
                <div><b>{account.split("@")[0].replace(/[._-]+/g, " ")}</b><small>{account}</small></div>
                <i>→</i>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= CREATE ACCOUNT ================= */
const FIELDS = [
  ["name", "Full name", "text", "name"],
  ["email", "Email address", "email", "email"],
  ["phone", "Mobile number", "tel", "tel"],
  ["password", "Password", "password", "new-password"],
  ["confirm", "Confirm password", "password", "new-password"],
];

function SignupScreen({ onBack }) {
  const { login } = useStore();
  const [d, setD] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [msg, setMsg] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!d.name.trim()) return setMsg("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return setMsg("Enter a valid email address.");
    if (d.phone.replace(/\D/g, "").length < 8) return setMsg("Enter a valid mobile number.");
    if (d.password.length < 6) return setMsg("Password must be at least 6 characters.");
    if (d.password !== d.confirm) return setMsg("Passwords don't match.");
    setMsg("Sign up isn't available yet.");
  };

  return (
    <div className="screen auth">
      <header className="au-top"><button type="button" onClick={onBack} aria-label="Back"><Back /></button><Logo h={28} /></header>
      <form className="au-form" onSubmit={submit} noValidate>
        <h1>Create account</h1>
        {FIELDS.map(([key, label, type, auto]) => (
          <label key={key}>{label}
            <input type={type} autoComplete={auto} value={d[key]} onChange={(e) => setD({ ...d, [key]: e.target.value })} />
          </label>
        ))}
        <div className="au-err" role="alert">{msg}</div>
        <button className="au-main" type="submit">Create account</button>
        <p className="au-join">Already have an account? <button type="button" onClick={onBack}>Log in</button></p>
      </form>
    </div>
  );
}

/* ================= PROFILE: name, contact, address + orders (backend only) ================= */
function Profile({ goShop, user, loading }) {
  const { orders, account, logout } = useStore();
  const info = {
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  };
  const initials = (info.name || "LoveMe").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="screen profile">
      <div className="scroll">
        <div className="pf-head">
          {user?.avatar
            ? <img className="pf-av pf-av-img" src={user.avatar} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            : <div className="pf-av">{initials}</div>}
          <div>
            <h1>{info.name || "Welcome"}</h1>
            <small>{account.email}</small>
            {user?.role && <span className="pf-role">{user.role}</span>}
          </div>
        </div>

        {/* stats strip */}
        <div className="pf-stats">
          <div><b>{user?.orderCount ?? 0}</b><span>Orders</span></div>
          <div><b>{user?.ordersToday ?? 0}</b><span>Today</span></div>
          <div><b>{money(user?.orderAmount ?? 0)}</b><span>Total spent</span></div>
        </div>

        <div className="pf-card pf-account">
          <div className="pf-top"><h3>My account</h3></div>
          <div className="pf-row">
            <I size={18}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></I>
            <div><label>Email</label>{account.email}</div>
          </div>
          {user?.lastLogin && (
            <div className="pf-row">
              <I size={18}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>
              <div><label>Last login</label>{user.lastLogin}</div>
            </div>
          )}
          <button className="pf-logout" onClick={logout}>Log out</button>
        </div>

        <div className="pf-card">
          <div className="pf-top"><h3>My details</h3></div>
          {loading ? (
            <div className="pf-row"><div className="nil">Loading…</div></div>
          ) : (
            <>
              <div className="pf-row">
                <I size={18}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" /></I>
                <div><label>Name</label>{info.name || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></I>
                <div><label>Contact</label>{info.phone || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></I>
                <div><label>Address</label>{info.address || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M4 6h16v12H4z" /><path d="M4 10h16" /></I>
                <div><label>Postcode</label>{user?.postcode || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></I>
                <div><label>City</label>{user?.city || <span className="nil">Not added</span>}</div>
              </div>
            </>
          )}
        </div>

        <div className="pf-title">My orders <small>{orders.length} {orders.length === 1 ? "order" : "orders"}</small></div>
        {orders.length ? orders.map((o) => <OrderCard key={o.id} o={o} />) : (
          <div className="pf-empty">
            <I size={40}><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2" /></I>
            {user?.orderCount ? `You have ${user.orderCount} orders on your account. Order details aren't loaded yet.` : "You haven't placed any orders yet."}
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
    { id: "wa", label: "WhatsApp", ch: "W", href: `https://wa.me/?text=${t}%20${u}` },
    { id: "fb", label: "Facebook", ch: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "x", label: "X", ch: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: "pin", label: "Pinterest", ch: "P", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
    { id: "tg", label: "Telegram", ch: "T", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "mail", label: "Email", ch: "@", href: `mailto:?subject=${t}&body=${u}` },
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
            <i className="sm-more">↗</i>More apps…
          </button>
        )}
        {opts.map((o) => (
          <a key={o.id} href={o.href} target="_blank" rel="noreferrer" onClick={close}>
            <i className={`sm-${o.id}`}>{o.ch}</i>{o.label}
          </a>
        ))}
        <button onClick={copy}><i className="sm-copy">⧉</i>{copied ? "Link copied ✓" : "Copy Link"}</button>
      </div>
    </>
  );
}

/* ================= PRODUCT (page 2 of layout PDF) ================= */
function Product({ product, initialVar, back, openCart, viewProducts, onCartChange }) {
  const vars = product.variations;
  const sel = vars ? initialVar || "toner" : null;
  const { count, addItem } = useStore();
  const [toast, setToast] = useState("");
  const [share, setShare] = useState(false);

  const v = vars?.find((x) => x.id === sel);
  const make = () => v
    ? { key: `${product.id}:${v.id}`, pid: product.id, vid: v.id, name: v.name, image: v.image, price: v.price, was: v.was }
    : { key: product.id, pid: product.id, vid: null, name: product.title, image: product.hero, price: product.fromPrice, was: null };
  const addToCart = async () => {
    const say = (m) => { setToast(m); setTimeout(() => setToast(""), 1500); };
    try { if (/^\d+$/.test(product.id)) await addToServerCart(product.id); }
    catch { return say("Couldn't add to cart"); }
    addItem(make(), 1);
    onCartChange?.();
    say("Added to cart");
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
        {product.rating && <div className="rating"><span className="st">★</span> <b>{product.rating}</b> <u>({product.reviews})</u> <span className="sold">{product.sold} sold</span></div>}

        <div className="row ship">
          <Truck />
          <div></div>
        </div>
      </div>

      <footer className="pbar">
        <button className="addb" onClick={addToCart} disabled={product.stock <= 0}><Cart size={18} /> {product.stock <= 0 ? "Out of stock" : "Add to cart"}</button>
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
  const [signup, setSignup] = useState(false);
  const { count, account } = useStore();
  const say = (m) => { setToast(m); setTimeout(() => setToast(""), 1500); };
  const goTab = (t) => { setSub(null); setTab(t); };
  const openProduct = (pid, vid, item) => setSub({ name: "product", pid, vid, item });

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => readToken());
  const [whoamiLoading, setWhoamiLoading] = useState(false);

  useEffect(() => {
    setToken(readToken());
  }, [account?.email]);

  useEffect(() => {
    const sync = () => setToken(readToken());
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

  // Re-fetch whoami (used after cart add/update/delete to refresh badge + cart tab)
  const reloadWhoami = () => {
    if (!account?.email || !token) return;
    fetchWhoAmI(token)
      .then((u) => setUser(u))
      .catch((err) => console.error("whoami failed:", err));
  };

  let body;
  if (!account || !token) {
    body = signup ? <SignupScreen onBack={() => setSignup(false)} /> : <LoginScreen onSignup={() => setSignup(true)} />;
  } else if (sub?.name === "product") {
    const product = sub.item || PRODUCTS.find((p) => p.id === sub.pid);
    body = <Product key={sub.pid + sub.vid} product={product} initialVar={sub.vid}
      back={() => setSub(null)} openCart={() => goTab("cart")}
      viewProducts={() => goTab("shop")} onCartChange={reloadWhoami} />;
  } else if (sub?.name === "checkout") {
    body = <Checkout back={() => setSub(null)} done={(id) => setSub({ name: "success", id })} user={user} />;
  } else if (sub?.name === "success") {
    body = <Success id={sub.id} viewOrders={() => goTab("profile")} keepShopping={() => goTab("home")} />;
  } else {
    body = (
      <>
        {tab === "home" && <HomeScreen openProduct={openProduct} openCart={() => goTab("cart")} />}
        {tab === "shop" && <ShopScreen openProduct={openProduct} say={say} />}
        {tab === "cart" && <CartScreen
          openProduct={openProduct}
          checkout={() => setSub({ name: "checkout" })}
          goShop={() => goTab("shop")}
          serverCart={user?.cart}
          onCartChange={reloadWhoami}
        />}
        {tab === "profile" && <Profile user={user} loading={whoamiLoading} goShop={() => goTab("shop")} />}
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