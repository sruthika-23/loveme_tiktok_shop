import { money, STEPS, METHODS } from "../store.jsx";
import { NO_IMAGE, onBadImage } from "./products.js";

export default function OrderCard({ o }) {
  const addr = o.address || {};
  const items = o.items || [];
  return (
    <div className="card ocard">
      <div className="oh">
        <span>#{o.id}</span>
        <span>{o.date}</span>
      </div>

      {/* status pill: from step if available, otherwise status/track */}
      <span className="stat">
        {STEPS[o.step] || o.status || (o.trackNo ? "Shipped" : "Order placed")}
      </span>

      {/* items */}
      {items.map((it) => (
        <div className="mini-it" key={it.key}>
          <img src={it.image || NO_IMAGE} alt="" onError={onBadImage} />
          <span style={{ flex: 1 }}>
            {it.name}
            <br />
            <small style={{ color: "var(--mut)" }}>
              {it.qty} × RM{Number(it.price).toFixed(2)}
              {it.lineWeight ? ` · ${it.lineWeight}` : ""}
            </small>
          </span>
          <b>RM{Number(it.lineTotal).toFixed(2)}</b>
        </div>
      ))}

      {/* totals */}
      <div className="sumrow">
        <span>Total qty</span>
        <span>{o.totalQty || items.reduce((s, i) => s + i.qty, 0)}</span>
      </div>
      {o.weight && (
        <div className="sumrow"><span>Total weight</span><span>{o.weight} g</span></div>
      )}
      {o.trackNo && (
        <div className="sumrow"><span>Tracking</span><span>{o.trackNo}</span></div>
      )}
      <div className="sumrow t">
        <span>{o.paid ? "Paid" : "Pay on delivery"} · {METHODS.find((m) => m.id === o.method)?.label || o.method}</span>
        <span>{money(Number(o.total) || 0)}</span>
      </div>

      {/* address */}
      {addr.name && (
        <div className="oh" style={{ marginTop: 6 }}>
          Deliver to: {addr.name}{addr.phone ? `, ${addr.phone}` : ""}
        </div>
      )}
      {addr.address && <div className="oh">{addr.address}</div>}
      {addr.remarks && <div className="oh">Remarks: {addr.remarks}</div>}

      {/* timeline */}
      <div className="tl">
        {STEPS.map((s, i) => (
          <div key={s} className={i < o.step ? "done" : i === o.step ? "cur" : ""}>
            {i === 1 && !o.paid ? "Order confirmed" : s}
          </div>
        ))}
      </div>

      {/* remove the Simulate next step for backend orders (no local advance) */}
    </div>
  );
}
