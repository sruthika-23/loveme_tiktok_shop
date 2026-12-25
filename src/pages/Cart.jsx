import { useNavigate } from "react-router-dom";
import { PRODUCTS } from "../data.js";
import { Cart, Price, Trash } from "../ui.jsx";
import { useStore } from "../store.jsx";
import Top from "../components/Top.jsx";
import useOpenProduct from "../components/useOpenProduct.js";

const Qty = ({ qty, setQty }) => (
  <div className="stepper">
    <button onClick={() => setQty(qty - 1)} disabled={qty === 1}>−</button>
    <span>{qty}</span>
    <button onClick={() => setQty(qty + 1)}>+</button>
  </div>
);

/* ================= CART ================= */
export default function CartPage() {
  const openProduct = useOpenProduct();
  const navigate = useNavigate();
  const checkout = () => navigate("/checkout");
  const goShop = () => navigate("/shop");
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
                <img src={it.image} alt="" onClick={() => PRODUCTS.some((p) => p.id === it.pid) && openProduct(it.pid, it.vid)} />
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
