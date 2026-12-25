import { useState } from "react";
import { useLocation, useNavigate, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { PRODUCTS } from "../data.js";
import { Logo, Back, Share, Cart, Chev, Bolt, Pencil, Bookmark, Truck, Price } from "../ui.jsx";
import { useStore } from "../store.jsx";
import { addToServerCart } from "../cartApi.js";
import ShareMenu from "../components/ShareMenu.jsx";
import Top from "../components/Top.jsx";
import { useProducts, toDetails } from "../components/products.js";

/* ================= PRODUCT ================= */
function ProductView({ product, initialVar, back, openCart, viewProducts, onCartChange }) {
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

export default function Product() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { state, key } = useLocation();
  const navigate = useNavigate();
  const { reloadWhoami } = useOutletContext();
  const { products, status } = useProducts();

  // Data passed from the list page, else looked up by id (refresh or shared link)
  const found = products.find((p) => String(p.id) === id);
  const product = state?.item || PRODUCTS.find((p) => p.id === id) || (found && toDetails(found));

  if (!product) return <div className="screen"><Top title="Product" back={() => navigate("/home")} /><div className="cempty">{status || "Product not found."}</div></div>;

  return <ProductView key={id + params.get("v")} product={product} initialVar={params.get("v")}
    back={() => (key === "default" ? navigate("/home") : navigate(-1))}
    openCart={() => navigate("/cart")} viewProducts={() => navigate("/shop")} onCartChange={reloadWhoami} />;
}
