// Sends "add to cart" to the backend (cart.php)
const AGENT_ID = 1; // value from the Postman collection: confirm with the backend developer

export async function addToServerCart(proId, qty = 1) {
  const token = localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  const res = await fetch("https://lovemeint.com/api/cart.php", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action: "add", proId: String(proId), agentId: AGENT_ID, qty }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.msg || "Couldn't add to cart");
}