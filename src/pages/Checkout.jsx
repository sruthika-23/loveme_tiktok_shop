import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useStore, money } from "../store.jsx";
import Top from "../components/Top.jsx";
import { NO_IMAGE, onBadImage } from "../components/products.js";
import { createServerPayment } from "../paymentApi.js";

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useOutletContext();
  const serverCart = user?.cart;
  const back = () => navigate("/cart");
  const done = (id) => navigate(`/order-success/${id}`, { replace: true });
  const { items, total, placeOrder } = useStore();
  const [method, setMethod] = useState("gateway");
  const [err, setErr] = useState("");
  const [processing, setProcessing] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [editingCustomer, setEditingCustomer] = useState(false);
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    postcode: "",
    state: "",
    country: "Malaysia",
  });

  useEffect(() => {
    setCustomer({
      name: user?.name || "",
      phone: user?.phone || "",
      address1: user?.address1 || "",
      address2: user?.address2 || "",
      city: user?.city || "",
      postcode: user?.postcode || "",
      state: user?.state || "",
      country: user?.country || "Malaysia",
    });
  }, [user]);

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

  const editCustomer = (field) => (event) => {
    setCustomer((current) => ({ ...current, [field]: event.target.value }));
  };

  const cancelCustomerEdit = () => {
    setCustomer({
      name: user?.name || "",
      phone: user?.phone || "",
      address1: user?.address1 || "",
      address2: user?.address2 || "",
      city: user?.city || "",
      postcode: user?.postcode || "",
      state: user?.state || "",
      country: user?.country || "Malaysia",
    });
    setEditingCustomer(false);
  };

  const finish = (serverId) => done(placeOrder({
    address: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address1 + ", " + customer.address2 + ", " + customer.postcode + " " + customer.city,
      remarks,
    },
    method,
    amount: totalAmt,
    serverId,
  }));

  const submit = async () => {
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address1.trim()) {
      setErr("Customer name, mobile no and address 1 are required.");
      return;
    }
    setErr("");
    if (method === "cod") {
      finish();
      return;
    }

    setProcessing(true);
    try {
      const result = await createServerPayment({
        customer: { ...customer, email: user?.email || "" },
        amount: totalAmt,
        remarks,
      });
      if (result.redirect) {
        window.location.assign(result.redirect);
        return;
      }
      finish(result.orderId);
    } catch (paymentError) {
      setErr(paymentError.message || "Couldn't start payment");
      setProcessing(false);
    }
  };

  if (!cartItems.length) {
    return <div className="screen"><Top title="Checkout" back={back} /><div className="cempty">Nothing to check out.</div></div>;
  }

  return (
    <div className="screen">
      <Top title="Checkout" back={back} />
      <div className="scroll">
        <div className="card">
          <div className="customer-head">
            <h3>Customer details</h3>
            <button type="button" onClick={() => editingCustomer ? cancelCustomerEdit() : setEditingCustomer(true)}>
              {editingCustomer ? "Cancel" : "Edit"}
            </button>
          </div>
          {editingCustomer ? (
            <div className="customer-fields">
              <label>Customer name<input className="inp" autoComplete="name" value={customer.name} onChange={editCustomer("name")} /></label>
              <label>Mobile no<input className="inp" type="tel" autoComplete="tel" value={customer.phone} onChange={editCustomer("phone")} /></label>
              <label>Address 1<input className="inp" autoComplete="address-line1" value={customer.address1} onChange={editCustomer("address1")} /></label>
              <label>Address 2<input className="inp" autoComplete="address-line2" value={customer.address2} onChange={editCustomer("address2")} /></label>
              <label>City<input className="inp" autoComplete="address-level2" value={customer.city} onChange={editCustomer("city")} /></label>
              <label>Postcode<input className="inp" inputMode="numeric" autoComplete="postal-code" value={customer.postcode} onChange={editCustomer("postcode")} /></label>
              <label>State<input className="inp" autoComplete="address-level1" value={customer.state} onChange={editCustomer("state")} /></label>
              <label>Country<input className="inp" autoComplete="country-name" value={customer.country} onChange={editCustomer("country")} /></label>
              <div className="customer-actions">
                <button type="button" onClick={cancelCustomerEdit}>Cancel</button>
                <button type="button" onClick={() => setEditingCustomer(false)}>Save details</button>
              </div>
            </div>
          ) : (
            <>
              <div className="sumrow"><span>Customer name</span><b>{customer.name || "—"}</b></div>
              <div className="sumrow"><span>Mobile no</span><b>{customer.phone || "—"}</b></div>
              <div className="sumrow"><span>Address 1</span><b>{customer.address1 || "—"}</b></div>
              <div className="sumrow"><span>Address 2</span><b>{customer.address2 || "—"}</b></div>
              <div className="sumrow"><span>City</span><b>{customer.city || "—"}</b></div>
              <div className="sumrow"><span>Postcode</span><b>{customer.postcode || "—"}</b></div>
              <div className="sumrow"><span>State</span><b>{customer.state || "—"}</b></div>
              <div className="sumrow"><span>Country</span><b>{customer.country || "—"}</b></div>
            </>
          )}
          <textarea
            className="inp checkout-remarks"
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
          <button className={"meth" + (method === "gateway" ? " on" : "")} onClick={() => setMethod("gateway")}>
            <i>🔒</i><span>Secure online payment</span><u />
          </button>
          <button className={"meth" + (method === "cod" ? " on" : "")} onClick={() => setMethod("cod")}>
            <i>💵</i><span>Cash on delivery</span><u />
          </button>
          {err && <div className="err">{err}</div>}
        </div>
      </div>

      <div className="fbar">
        <button className="s-add" onClick={submit} disabled={processing}>
          {processing ? "Starting secure payment…" : method === "cod" ? "Place order" : `Pay ${money(totalAmt)}`}
        </button>
      </div>

    </div>
  );
}
