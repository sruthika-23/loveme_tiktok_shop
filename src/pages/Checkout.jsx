import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useStore, money } from "../store.jsx";
import Top from "../components/Top.jsx";
import { NO_IMAGE, onBadImage } from "../components/products.js";
import { createServerPayment } from "../paymentApi.js";
import { fetchInitialOptions } from "../initialApi.js";

export default function Checkout() {
  const navigate = useNavigate();
  const { user, reloadWhoami } = useOutletContext();
  const serverCart = user?.cart;
  const back = () => navigate("/cart");
  const done = (id) => navigate(`/order-success/${id}`, { replace: true });
  const { items, total, placeOrder } = useStore();
  const [method, setMethod] = useState("gateway");
  const [err, setErr] = useState("");
  const [processing, setProcessing] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [statesError, setStatesError] = useState("");
  const [shippingAmount, setShippingAmount] = useState(serverCart?.shippingCost || 0);
  const [editingCustomer, setEditingCustomer] = useState(false);
  const customerInitialized = useRef(false);
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    postcode: "",
    state: "",
    country: "Malaysia",
    countryId: "",
  });

  console.log(shippingAmount);

  useEffect(() => {
    if (!user || customerInitialized.current) return;
    setCustomer({
      name: user?.name || "",
      phone: user?.phone || "",
      address1: user?.address1 || "",
      address2: user?.address2 || "",
      city: user?.city || "",
      postcode: user?.postcode || "",
      state: user?.state || "",
      country: user?.country || "Malaysia",
      countryId: "",
    });
    customerInitialized.current = true;
  }, [user]);

  // Keep shipping in step with the server cart, including after Save details reloads it.
  useEffect(() => {
    if (serverCart) setShippingAmount(serverCart.shippingCost || 0);
  }, [serverCart]);

  useEffect(() => {
    let active = true;
    fetchInitialOptions()
      .then((options) => {
        if (!active) return;
        setCountries(options.countries);
        setStates(options.states);
        setCustomer((current) => {
          const match = options.countries.find((country) =>
            country.name.toLowerCase() === current.country.toLowerCase()
          );
          return match ? { ...current, countryId: match.id } : current;
        });
      })
      .catch((error) => {
        if (!active) return;
        setStatesError(error.message || "Couldn't load states");
      });
    return () => { active = false; };
  }, []);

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
  const cartSubtotal = useServer
    ? Math.max(0, serverCart.totalAmount - (serverCart.shippingCost || 0))
    : total;
  const totalAmt = cartSubtotal + shippingAmount;
  const totalWeight = useServer ? (serverCart.totalWeight || "") : "";
  // The saved state can be an id or a name, depending on what whoami returned.
  const selectedState = states.find((state) =>
    state.id === String(customer.state) ||
    state.name.toLowerCase() === String(customer.state).toLowerCase()
  );
  const stateName = selectedState?.name || customer.state;
  const regionId = selectedState?.regionId || 1;

  const editCustomer = (field) => (event) => {
    setCustomer((current) => ({ ...current, [field]: event.target.value }));
  };

  const selectCountry = async (event) => {
    const countryId = event.target.value;
    const country = countries.find((option) => option.id === countryId);
    setCustomer((current) => ({
      ...current,
      countryId,
      country: country?.name || "",
      state: "",
    }));
    setStates([]);
    setShippingAmount(0);
    setStatesError("");
    if (!countryId) return;
    try {
      const options = await fetchInitialOptions(countryId);
      setStates(options.states);
      setShippingAmount(options.shippingAmount);
    } catch (error) {
      setStatesError(error.message || "Couldn't load states");
    }
  };

  const selectState = (event) => {
    const stateId = event.target.value;
    setCustomer((current) => ({ ...current, state: stateId }));
  };

  const saveCustomerDetails = () => {
    customerInitialized.current = true;
    setErr("");
    setEditingCustomer(false);
    reloadWhoami({ regionId, stateId: selectedState?.id }, (error) => {
      setErr(error.message || "Couldn't refresh customer details");
    });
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
      countryId: "",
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
        regionId,
      });
      if (result.redirect) {
        window.location.assign(result.redirect);
        return;
      }
      finish(result.orderId);
    } catch (paymentError) {
      setErr(paymentError.message || "Payment failed");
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
            <h3>Shipping details</h3>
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
              <label>State
                <select className="inp" autoComplete="address-level1" value={customer.state} onChange={selectState}>
                  <option value="">Select state</option>
                  {states.map((state) => <option key={state.id} value={state.id} data-region={state.regionId}>{state.name}</option>)}
                  {customer.state && !states.some((state) => state.id === customer.state) &&
                    <option value={customer.state}>{customer.state}</option>}
                </select>
              </label>
              <label>Country
                {countries.length ? (
                  <select className="inp" autoComplete="country-name" value={customer.countryId} onChange={selectCountry}>
                    <option value="">Select country</option>
                    {countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
                  </select>
                ) : (
                  <input className="inp" autoComplete="country-name" value={customer.country} onChange={editCustomer("country")} />
                )}
              </label>
              <div className="customer-actions">
                <button type="button" onClick={cancelCustomerEdit}>Cancel</button>
                <button type="button" onClick={saveCustomerDetails}>Save details</button>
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
              <div className="sumrow"><span>State</span><b>{stateName || "—"}</b></div>
              <div className="sumrow"><span>Country</span><b>{customer.country || "—"}</b></div>
            </>
          )}
          {statesError && <div className="err">{statesError}</div>}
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
              <b>RM {Number(it.lineTotal).toFixed(2)}</b>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="sumrow"><span>Total qty</span><span>{totalQty}</span></div>
          <div className="sumrow"><span>Total weight</span><span>{totalWeight || "—"}</span></div>
          <div className="sumrow"><span>Shipping amount</span><span>{money(shippingAmount)}</span></div>
          <div className="sumrow"><span>Subtotal amount</span><span>{money(cartSubtotal)}</span></div>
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
          {processing ? "Processing payment…" : method === "cod" ? "Place order" : `Pay ${money(totalAmt)}`}
        </button>
      </div>

    </div>
  );
}
