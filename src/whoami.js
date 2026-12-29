import { getAgentId } from "./agent.js";

const WHOAMI_URL = "https://lovemeint.com/api/whoami.php";

const clean = (s) => String(s || "").trim().replace(/,+$/, "");
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

const STATUS_STEP = {
  pending: 0, placed: 0, "order placed": 0,
  confirmed: 1, "order confirmed": 1,
  packed: 2,
  ready: 3, "ready for delivery": 3,
  out_for_delivery: 4, "out for delivery": 4,
  delivered: 5, completed: 5,
};

export async function fetchWhoAmI(token, { agentId = getAgentId(), regionId = 1, stateId } = {}) {
  const res = await fetch(WHOAMI_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ agentId, regionId, ...(stateId ? { stateId } : {}) }),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.msg || `whoami failed (${res.status})`);
  }

  const agent = data.agent || {};
  const stats = data.stats || {};
  const cart = data.cart || {};
  const summary = cart.summary || {};
  const rawOrders = data.orders || [];

  const address = [
    agent.address1,
    agent.address2,
    agent.postcode,
    agent.city,
  ]
    .map(clean)
    .filter((part, i, all) => part && all.indexOf(part) === i)
    .join(", ");

  return {
    id: agent.id || "",
    name: agent.full_name || agent.fname || "",
    email: agent.email || "",
    phone: agent.phone || "",
    role: agent.role_label || "",
    isAdmin: !!agent.is_admin,
    avatar: agent.profile_url || "",
    address: address || clean(agent.full_address),
    address1: clean(agent.address1),
    address2: clean(agent.address2),
    postcode: clean(agent.postcode),
    city: [clean(agent.address1), clean(agent.address2)].filter(Boolean).join(", ") || clean(agent.city),
    state: agent.state || "",
    country: agent.country || "Malaysia",
    lastLogin: agent.last_login || "",
    orderCount: num(stats.orders_total),
    ordersToday: num(stats.orders_today),
    orderAmount: num(stats.order_amount),

    /* ---- BACKEND ORDERS ---- */
    orders: rawOrders.map((o) => {
      const rec = o.recipient || {};
      const fullAddr = [
        clean(rec.address1),
        clean(rec.address2),
        clean(rec.postcode),
        clean(rec.city),
      ]
        .filter(Boolean)
        .join(", ");

      return {
        id: String(o.orderNo || o.orderId || ""),
        orderId: o.orderId || null,
        date: o.orderDate || "",
        status: o.status || "",
        step: STATUS_STEP[(o.status || "").toLowerCase()] ?? num(o.step) ?? 0,
        total: num(o.total_amount || o.amount),
        shipping: num(o.shipping),
        weight: o.weight || "",
        trackNo: o.track_no || "",
        trackType: o.track_type || "",
        trackUrl: o.track_url || o.trackUrl || o.tracking_url || o.trackingUrl || "",
        totalQty: num(o.total_qty),
        paid: o.paid === true || o.payment_status === "paid",
        method: o.method || o.payment_method || "cod",
        address: {
          name: rec.name || "",
          phone: rec.mobile || "",
          address: fullAddr,
          remarks: o.remarks || "",
        },
        items: (o.items || []).map((it) => ({
          key: String(it.od_id || it.proId || it.product || ""),
          proId: String(it.proId || ""),
          name: it.product || "",
          image: it.image_url || "",
          qty: num(it.qty),
          price: num(it.price),
          lineTotal: num(it.line_total),
          weight: it.weight || "",
          lineWeight: it.line_weight || "",
        })),
      };
    }),

    /* ---- CART ---- */
    cart: {
      tokNo: cart.tokNo || "",
      count: num(cart.count),
      totalQty: num(summary.total_qty),
      totalItems: num(summary.total_items),
      totalAmount: num(summary.total_amount),
      shippingCost: num(summary.shipping_cost),
      totalWeight: summary.total_weight || "",
      totalWeightG: num(summary.total_weight_g),
      items: (cart.items || []).map((it) => ({
        tokId: it.tokId,
        proId: String(it.proId),
        name: it.product || "",
        image: it.image_url || "",
        qty: num(it.qty),
        price: num(it.price),
        lineTotal: num(it.line_total),
        weight: it.weight || "",
        lineWeight: it.line_weight || "",
      })),
    },
  };
}