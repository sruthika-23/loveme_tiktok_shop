import { getAgentId } from "./agent.js";

const PAYMENT_URL = "https://lovemeint.com/api/payment.php";

const tokenFromStorage = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  } catch {
    return null;
  }
};

export const paymentRedirect = (url) => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
};

export async function createServerPayment({ customer, amount, remarks, regionId }) {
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
      agentId: getAgentId(),
      regionId,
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

  const redirect = paymentRedirect(data.paymentUrl);
  if (!redirect) {
    throw new Error("Payment link not received. Please try again.");
  }

  return {
    redirect,
    referenceId: data.referenceId,
    payId: data.payId,
    tokNo: data.tokNo,
    amount: data.amount,
  };
}