import { useNavigate, useOutletContext } from "react-router-dom";
import { I } from "../ui.jsx";
import { useStore, money } from "../store.jsx";
import OrderCard from "../components/OrderCard.jsx";

/* ================= PROFILE: name, contact, address + backend orders ================= */
export default function Profile() {
  
  const navigate = useNavigate();
  const goShop = () => navigate("/shop");
  const { user, loading } = useOutletContext();
  const { account, logout } = useStore();
  const info = {
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  };
  const orders = user?.orders || [];   // orders now come from whoami (backend)
  const initials = (info.name || "LoveMe").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="screen profile">
      <div className="scroll">
        <div className="pf-head">
          {user?.avatar
            ? <img className="pf-av pf-av-img" src={user.avatar} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            : <div className="pf-av">{initials}</div>}
          <div>
            <h1>{info.name || "Welcome"}</h1>
            <small>{account.email}</small>
            {user?.role && <span className="pf-role">{user.role}</span>}
          </div>
        </div>

        {/* stats strip */}
        <div className="pf-stats">
          <div><b>{user?.orderCount ?? 0}</b><span>Orders</span></div>
          <div><b>{user?.ordersToday ?? 0}</b><span>Today</span></div>
          <div><b>{money(user?.orderAmount ?? 0)}</b><span>Total spent</span></div>
        </div>

        <div className="pf-card pf-account">
          <div className="pf-top"><h3>My account</h3></div>
          <div className="pf-row">
            <I size={18}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></I>
            <div><label>Email</label>{account.email}</div>
          </div>
          {user?.lastLogin && (
            <div className="pf-row">
              <I size={18}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>
              <div><label>Last login</label>{user.lastLogin}</div>
            </div>
          )}
          <button className="pf-logout" onClick={logout}>Log out</button>
        </div>

        <div className="pf-card">
          <div className="pf-top"><h3>My details</h3></div>
          {loading ? (
            <div className="pf-row"><div className="nil">Loading…</div></div>
          ) : (
            <>
              <div className="pf-row">
                <I size={18}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" /></I>
                <div><label>Name</label>{info.name || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></I>
                <div><label>Contact</label>{info.phone || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></I>
                <div><label>Address</label>{info.address || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><path d="M4 6h16v12H4z" /><path d="M4 10h16" /></I>
                <div><label>Postcode</label>{user?.postcode || <span className="nil">Not added</span>}</div>
              </div>
              <div className="pf-row">
                <I size={18}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></I>
                <div><label>City</label>{user?.city || <span className="nil">Not added</span>}</div>
              </div>
            </>
          )}
        </div>

        <div className="pf-title">My orders <small>{orders.length} {orders.length === 1 ? "order" : "orders"}</small></div>
        {loading ? (
          <div className="pf-empty">Loading orders…</div>
        ) : orders.length ? (
          orders.map((o) => <OrderCard key={o.id} o={o} />)
        ) : (
          <div className="pf-empty">
            <I size={40}><path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2" /></I>
            {user?.orderCount ? `You have ${user.orderCount} orders on your account. Order details aren't loaded yet.` : "You haven't placed any orders yet."}
            <button className="cbtn" onClick={goShop}>Start shopping</button>
          </div>
        )}
        <div className="pf-pad" />
      </div>
    </div>
  );
}
