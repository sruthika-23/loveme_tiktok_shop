const AGENT_ID = 1; // value from the Postman collection: confirm with the backend developer

const CART_URL = "https://lovemeint.com/api/cart.php";

const tokenFromStorage = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  } catch {
    return null;
  }
};

const cartRequest = async (body) => {
  const token = tokenFromStorage();
  if (!token) throw new Error("Please log in again");

  const res = await fetch(CART_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ...body, agentId: AGENT_ID }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.msg || "Cart request failed");
  return data;
};

export function addToServerCart(proId, qty = 1) {
  return cartRequest({ action: "add", proId: String(proId), qty });
}

// qty is the new total quantity for the item, not the change
export function editServerCart(proId, tokId, qty) {
  return cartRequest({
    action: "edit",
    proId: String(proId),
    ...(tokId ? { tokId: String(tokId) } : {}),
    qty,
  });
}

export function removeFromServerCart(proId, tokId) {
  return cartRequest({
    action: "delete",
    proId: String(proId),
    ...(tokId ? { tokId: String(tokId) } : {}),
  });
}