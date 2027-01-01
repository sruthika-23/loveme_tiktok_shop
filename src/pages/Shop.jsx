import { useEffect, useRef, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { Back, Search, Price } from "../ui.jsx";
import { useStore, money } from "../store.jsx";
import { addToServerCart } from "../cartApi.js";
import { useProducts, photo, onBadImage, toDetails } from "../components/products.js";
import useOpenProduct from "../components/useOpenProduct.js";
import CategoryFolders from "../components/CategoryFolders.jsx";

/* ================= SHOP ================= */
export default function Shop({ showFolders = false, categoryId, categoryName }) {
  const openProduct = useOpenProduct();
  const { say, reloadWhoami } = useOutletContext();
  const { items, addItem, setQty } = useStore();
  const navigate = useNavigate();
  const catId = categoryId;
  const category = categoryName || "Category";
  const { products, status } = useProducts(catId === null ? undefined : catId);
  const [q, setQ] = useState("");
  const [visible, setVisible] = useState(8);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef(null);

  const list = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const shown = list.slice(0, visible);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && visible < list.length && !loadingMore) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisible((v) => v + 8);
          setLoadingMore(false);
        }, 300);
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [visible, list.length, loadingMore]);

  useEffect(() => { setVisible(8); }, [q]);

  const add = async (p) => {
    try { await addToServerCart(p.id); } catch { return say("Couldn't add to cart"); }
    addItem({ key: p.id, pid: p.id, vid: null, name: p.name, image: photo(p), price: Number(p.cus_price), was: null }, 1);
    reloadWhoami();
    say("Added to cart");
  };

  const changeQty = async (p, delta) => {
    const cartItem = items.find((item) =>
      String(item.pid || item.proId || item.key) === String(p.id)
    );
    if (!cartItem) return;

    try {
      await addToServerCart(p.id, delta);
    } catch {
      return say("Couldn't update cart");
    }

    if (delta > 0) {
      addItem({ key: p.id, pid: p.id, vid: null, name: p.name, image: photo(p), price: Number(p.cus_price), was: null }, 1);
    } else {
      setQty(cartItem.key, cartItem.qty - 1);
    }
    reloadWhoami();
  };

  if (showFolders) {
    return (
      <div className="screen">
        <div className="scroll">
          <CategoryFolders />
          <div className="cpad" />
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="sub">
        <button onClick={() => navigate("/categories")} aria-label="All categories"><Back /></button>
        <h2>{category}</h2>
        <span />
      </div>
      <div className="sh-top"><div className="spill"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${category.toLowerCase()}`} /></div></div>
      <div className="scroll">
        <div className="pgrid">
          {shown.map((p) => (
            <div className="pcard" key={p.id}>
              <button type="button" onClick={() => openProduct(p.id, null, toDetails(p))}>
                <img src={photo(p)} alt={p.name} loading="lazy" onError={onBadImage} />
                <div className="pi">
                  <p>{p.name}</p>
                  <div className="pr"><Price n={Number(p.cus_price)} big={17} small={11} /></div>
                </div>
              </button>
              {(() => {
                const cartItem = items.find((item) =>
                  String(item.pid || item.proId || item.key) === String(p.id)
                );
                return cartItem ? (
                  <div className="shop-stepper">
                    <button onClick={() => changeQty(p, -1)} disabled={cartItem.qty === 1} aria-label={`Decrease ${p.name} quantity`}>−</button>
                    <span>{cartItem.qty}</span>
                    <button onClick={() => changeQty(p, 1)} aria-label={`Increase ${p.name} quantity`}>+</button>
                    <b>{money(cartItem.qty * cartItem.price)}</b>
                  </div>
                ) : (
                  <button className="add" onClick={() => add(p)} disabled={p.stock <= 0}>
                    {p.stock > 0 ? "Add to cart" : "Out of stock"}
                  </button>
                );
              })()}
            </div>
          ))}
          {status && <p className="empty">{status}</p>}
          {!status && !list.length && <p className="empty">No products found in {category}.</p>}
        </div>

        {visible < list.length && (
          <div ref={sentinelRef} className="more-row">
            {loadingMore && <div className="spin" />}
          </div>
        )}
        <div className="cpad" />
      </div>
    </div>
  );
}
