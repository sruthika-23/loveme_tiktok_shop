import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { PRODUCTS } from "../data.js";
import { Cart, Price, Trash } from "../ui.jsx";
import { useStore, money } from "../store.jsx";
import Top from "../components/Top.jsx";
import useOpenProduct from "../components/useOpenProduct.js";
import { editServerCart, removeFromServerCart } from "../cartApi.js";

const Qty = ({ qty, setQty, lineTotal, disabled }) => (
  <div className="stepper">
    <button onClick={() => setQty(qty - 1)} disabled={disabled || qty === 1}>−</button>
    <span>{qty}</span>
    <button onClick={() => setQty(qty + 1)} disabled={disabled}>+</button>
    <b>{money(lineTotal)}</b>
  </div>
);

/* ================= CART ================= */
export default function CartPage() {
  const openProduct = useOpenProduct();
  const navigate = useNavigate();
  const { reloadWhoami } = useOutletContext();
  const checkout = () => navigate("/checkout");
  const goShop = () => navigate("/shop");
  const { items, count, total, setQty, remove } = useStore();
  const [removing, setRemoving] = useState("");
  const [updating, setUpdating] = useState(false);
  const [cartError, setCartError] = useState("");

  const changeQty = async (item, qty) => {
    const proId = item.pid || item.proId;
    setUpdating(true);
    setCartError("");
    try {
      // sample products (non-numeric ids) exist only in the browser
      const onServer = /^\d+$/.test(String(proId));
      if (onServer) await editServerCart(proId, item.tokId, qty);
      setQty(item.key, qty);
      if (onServer) await reloadWhoami();
    } catch (err) {
      setCartError(err.message || "Couldn't update quantity");
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (item) => {
    setRemoving(item.key);
    setCartError("");
    try {
      await removeFromServerCart(item.pid || item.proId, item.tokId);
      remove(item.key);
      reloadWhoami();
    } catch (err) {
      setCartError(err.message || "Couldn't remove this item");
    } finally {
      setRemoving("");
    }
  };
  return (
    <div className="screen">
      <Top title={`Cart (${count})`} />
      {!items.length ? (
        <div className="cempty"><Cart size={54} /><div>Your cart is empty</div><button className="cbtn" onClick={goShop}>Go shopping</button></div>
      ) : (
        <>
          <div className="scroll">
            {cartError && <div className="cart-error">{cartError}</div>}
            {items.map((it) => (
              <div className="citem" key={it.key}>
                <img src={it.image} alt="" onClick={() => PRODUCTS.some((p) => p.id === it.pid) && openProduct(it.pid, it.vid)} />
                <div className="ci">
                  <div className="nm">{it.name}</div>
                  <div className="row2">
                    <span className="pk"><Price n={it.price} big={16} small={11} />{it.was && <s>RM {it.was}</s>}</span>
                    <Qty qty={it.qty} lineTotal={it.qty * it.price} setQty={(q) => changeQty(it, q)} disabled={updating || !!removing} />
                  </div>
                </div>
                <button className="rm" onClick={() => removeItem(it)} aria-label="Remove" disabled={updating || removing === it.key}><Trash /></button>
              </div>
            ))}
            <div className="cpad" />
          </div>
          <div className="cbar">
            <div className="tot">Total<Price n={total} big={20} small={12} /></div>
            <button className="cbtn" onClick={checkout} disabled={updating}>Checkout ({count})</button>
          </div>
        </>
      )}
    </div>
  );
}
