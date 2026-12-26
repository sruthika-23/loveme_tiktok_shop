const PAYMENT_URL = "/api/payment.php";
const AGENT_ID = 1;

const tokenFromStorage = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  } catch {
    return null;
  }
};

const findValue = (value, keys) => {
  if (!value || typeof value !== "object") return "";
  for (const key of keys) {
    if (typeof value[key] === "string" || typeof value[key] === "number") return String(value[key]);
  }
  for (const nested of Object.values(value)) {
    if (nested && typeof nested === "object") {
      const found = findValue(nested, keys);
      if (found) return found;
    }
  }
  return "";
};

const paymentRedirect = (data) => {
  const url = findValue(data, [
    "payment_url", "paymentUrl", "redirect_url", "redirectUrl",
    "checkout_url", "checkoutUrl", "gateway_url", "gatewayUrl", "url",
  ]);
  if (!url) return "";
  try {
    const parsed = new URL(url, window.location.origin);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
};

export async function createServerPayment({ customer, amount, remarks }) {
  const token = tokenFromStorage();
  if (!token) throw new Error("Please log in again");

  const res = await fetch(PAYMENT_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      orderType: 1,
      agentId: AGENT_ID,
      shippingName: customer.name,
      emailId: customer.email,
      shippingMobile: customer.phone,
      shippingad1: customer.address1,
      shippingad2: customer.address2,
      shippingcity: customer.city,
      shippingpost: customer.postcode,
      shippingstate: customer.state,
      shippingCountry: customer.country,
      shippingRemark: remarks,
      overalltotalcost: Number(amount).toFixed(2),
    }),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Payment gateway returned an invalid response.");
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.msg || data.message || `Payment request failed (${res.status})`);
  }

  const redirect = paymentRedirect(data);
  const orderId = findValue(data, ["orderId", "order_id", "orderNo", "order_no", "id"]);
  if (!redirect && !orderId) {
    throw new Error("Payment gateway did not return a payment URL or order number.");
  }

  return { redirect, orderId };
}
