import { useNavigate } from "react-router-dom";
import { Logo, Cart, Search } from "../ui.jsx";
import { useStore } from "../store.jsx";
import Banners from "../components/Banners.jsx";
import CatTiles from "../components/CatTiles.jsx";
import PendingPayment from "../components/PendingPayment.jsx";
import useOpenProduct from "../components/useOpenProduct.js";

/* ================= HOME ================= */
export default function Home() {
  const openProduct = useOpenProduct();
  const navigate = useNavigate();
  const openCart = () => navigate("/cart");
  const { count } = useStore();
  return (
    <div className="screen">
      <div className="scroll">
        <div className="hbanner">
          <Banners onOpen={(b) => openProduct(b.pid, b.vid)} />
          <div className="b-top">
            <b><Logo h={30} pill /></b>
            <span className="b-ic"><Search size={20} /></span>
            <button className="b-ic cartb" onClick={openCart} aria-label="Cart"><Cart size={20} />{count > 0 && <em>{count}</em>}</button>
          </div>
        </div>
        <PendingPayment />
        <CatTiles openProduct={openProduct} />
      </div>
    </div>
  );
}
