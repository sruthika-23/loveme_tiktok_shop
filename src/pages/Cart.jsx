import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { PRODUCTS } from "../data.js";
import { Cart, Price, Trash } from "../ui.jsx";
import { useStore, money } from "../store.jsx";
import Top from "../components/Top.jsx";
import useOpenProduct from "../components/useOpenProduct.js";
import { removeFromServerCart } from "../cartApi.js";

const Qty = ({ qty, setQty, lineTotal }) => (
  <div className="stepper">
    <button onClick={() => setQty(qty - 1)} disabled={qty === 1}>−</button>
    <span>{qty}</span>
    <button onClick={() => setQty(qty + 1)}>+</button>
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
  const [removeError, setRemoveError] = useState("");

  const removeItem = async (item) => {
    setRemoving(item.key);
    setRemoveError("");
    try {
      await removeFromServerCart(item.pid || item.proId, item.tokId);
      remove(item.key);
      reloadWhoami();
    } catch (err) {
      setRemoveError(err.message || "Couldn't remove this item");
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
            {removeError && <div className="cart-error">{removeError}</div>}
            {items.map((it) => (
              <div className="citem" key={it.key}>
                <img src={it.image} alt="" onClick={() => PRODUCTS.some((p) => p.id === it.pid) && openProduct(it.pid, it.vid)} />
                <div className="ci">
                  <div className="nm">{it.name}</div>
                  <div className="row2">
                    <span className="pk"><Price n={it.price} big={16} small={11} />{it.was && <s>RM{it.was}</s>}</span>
                    <Qty qty={it.qty} lineTotal={it.qty * it.price} setQty={(q) => setQty(it.key, q)} />
                  </div>
                </div>
                <button className="rm" onClick={() => removeItem(it)} aria-label="Remove" disabled={removing === it.key}><Trash /></button>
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
