import { useEffect, useState } from "react";
import { fetchInitialOptions } from "../initialApi.js";
import { money } from "../store.jsx";

const clock = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/* ---------- unpaid checkouts, shown until their payment link expires ---------- */
export default function PendingPayment() {
  const [payments, setPayments] = useState([]);
  const [now, setNow] = useState(Date.now);

  // load on open, and again when the customer comes back from the payment page
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      fetchInitialOptions()
        .then((options) => {
          if (!active) return;
          setNow(Date.now());
          setPayments(options.pendingPayments);
        })
        .catch((err) => console.error("pending payment failed:", err));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const open = payments.filter((p) => p.expiresAt > now);
  const ticking = open.length > 0;

  useEffect(() => {
    if (!ticking) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [ticking]);

  return open.map((p) => (
    <div className="card pending-pay" key={p.url}>
      <div>
        <h3>Pending payment</h3>
        <b>{money(p.amount)}</b>
        <small>Expires in {clock(p.expiresAt - now)}</small>
      </div>
      <a className="cbtn" href={p.url}>Pay now</a>
    </div>
  ));
}
