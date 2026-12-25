import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Check } from "../ui.jsx";
import { useStore, money, METHODS } from "../store.jsx";
import Top from "../components/Top.jsx";
import { NO_IMAGE, onBadImage } from "../components/products.js";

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

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const serverCart = user?.cart;
  const back = () => navigate("/cart");
  const done = (id) => navigate(`/order-success/${id}`, { replace: true });
  const { items, total, placeOrder } = useStore();
  const [method, setMethod] = useState("card");
  const [err, setErr] = useState("");
  const [pay, setPay] = useState(false);
  const [remarks, setRemarks] = useState("");

  const useServer = !!serverCart?.items?.length;
  const cartItems = useServer
    ? serverCart.items.map((it) => ({
        key: it.tokId,
        name: it.name,
        image: it.image,
        qty: it.qty,
        price: it.lineTotal,
        weight: it.lineWeight || "",
        lineTotal: it.lineTotal,
      }))
    : items.map((it) => ({
        key: it.key,
        name: it.name,
        image: it.image,
        qty: it.qty,
        price: it.price * it.qty,
        weight: "",
        lineTotal: it.price * it.qty,
      }));

  const totalQty = useServer ? serverCart.totalQty : items.reduce((s, i) => s + i.qty, 0);
  const totalAmt = useServer ? serverCart.totalAmount : total;
  const totalWeight = useServer ? (serverCart.totalWeight || "") : "";

  const customer = {
    name: user?.name || "",
    phone: user?.phone || "",
    address1: user?.address1 || "",
    address2: user?.address2 || "",
    city: user?.city || "",
    postcode: user?.postcode || "",
    state: user?.state || "",
    country: user?.country || "Malaysia",
  };

  const finish = () => done(placeOrder({
    address: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address1 + ", " + customer.address2 + ", " + customer.postcode + " " + customer.city,
      remarks,
    },
    method,
    amount: totalAmt,
  }));

  const submit = () => {
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address1.trim()) {
      setErr("Customer name, mobile no and address 1 are required.");
      return;
    }
    setErr("");
    method === "cod" ? finish() : setPay(true);
  };

  if (!cartItems.length) {
    return <div className="screen"><Top title="Checkout" back={back} /><div className="cempty">Nothing to check out.</div></div>;
  }

  return (
    <div className="screen">
      <Top title="Checkout" back={back} />
      <div className="scroll">
        <div className="card">
          <h3>Customer details</h3>
          <div className="sumrow"><span>Customer name</span><b>{customer.name || "—"}</b></div>
          <div className="sumrow"><span>Mobile no</span><b>{customer.phone || "—"}</b></div>
          <div className="sumrow"><span>Address 1</span><b>{customer.address1 || "—"}</b></div>
          <div className="sumrow"><span>Address 2</span><b>{customer.address2 || "—"}</b></div>
          <div className="sumrow"><span>City</span><b>{customer.city || "—"}</b></div>
          <div className="sumrow"><span>Postcode</span><b>{customer.postcode || "—"}</b></div>
          <div className="sumrow"><span>State</span><b>{customer.state || "—"}</b></div>
          <div className="sumrow"><span>Country</span><b>{customer.country || "—"}</b></div>
          <textarea
            className="inp"
            placeholder="Remarks (optional)"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        <div className="card">
          <h3>Cart details ({cartItems.length})</h3>
          {cartItems.map((it) => (
            <div className="mini-it" key={it.key} style={{ alignItems: "flex-start" }}>
              <img src={it.image || NO_IMAGE} alt="" onError={onBadImage} />
              <span style={{ flex: 1 }}>
                {it.name}
                <br />
                <small style={{ color: "var(--mut)" }}>
                  Qty {it.qty} · {it.weight || "—"}
                </small>
              </span>
              <b>RM{Number(it.lineTotal).toFixed(2)}</b>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="sumrow"><span>Total qty</span><span>{totalQty}</span></div>
          <div className="sumrow"><span>Total weight</span><span>{totalWeight || "—"}</span></div>
          <div className="sumrow t"><span>Total amount</span><span>{money(totalAmt)}</span></div>
        </div>

        <div className="card">
          <h3>Payment method</h3>
          {METHODS.map((m) => (
            <button key={m.id} className={"meth" + (method === m.id ? " on" : "")} onClick={() => setMethod(m.id)}>
              <i>{m.icon}</i><span>{m.label}</span><u />
            </button>
          ))}
          {err && <div className="err">{err}</div>}
        </div>
      </div>

      <div className="fbar">
        <button className="s-add" onClick={submit}>
          {method === "cod" ? "Place order" : `Pay ${money(totalAmt)}`}
        </button>
      </div>

      {pay && <PayModal method={method} amount={totalAmt} onSuccess={finish} onCancel={() => setPay(false)} />}
    </div>
  );
}
