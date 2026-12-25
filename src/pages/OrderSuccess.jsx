import { useNavigate, useParams } from "react-router-dom";
import { Check } from "../ui.jsx";

/* ================= ORDER SUCCESS + ORDERS ================= */
export default function OrderSuccess() {
  const { id } = useParams();
  const navigate = useNavigate();
  const viewOrders = () => navigate("/profile");
  const keepShopping = () => navigate("/home");
  return (
    <div className="screen">
      <div className="cempty">
        <div className="okc"><Check /></div>
        <b style={{ color: "#fff", fontSize: 18 }}>Order placed!</b>
        <div>Order #{id}</div>
        <span className="stat">Ready for delivery</span>
        <button className="cbtn" onClick={viewOrders}>View orders</button>
        <button className="cbtn ghost" onClick={keepShopping}>Continue shopping</button>
      </div>
    </div>
  );
}
