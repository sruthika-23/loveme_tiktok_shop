import { useEffect, useState } from "react";

/* ---------- products from the backend (Home & Shop) ---------- */
export const NO_IMAGE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#eee"/><text x="100" y="105" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#777">No image</text></svg>');
export const photo = (p) => (p.image ? p.image_url : NO_IMAGE);
export const onBadImage = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = NO_IMAGE; };

export const toDetails = (p) => ({ id: p.id, title: p.name, hero: photo(p), fromPrice: Number(p.cus_price), stock: p.stock });

export function useProducts(catId) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("Loading products…");

  useEffect(() => {
    const token = localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
    fetch("https://lovemeint.com/api/product.php", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        get_product: "1",
        ...(catId !== undefined ? { proCat: Number(catId) || 0 } : {}),
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.ok || !Array.isArray(data.products)) return setStatus(data.msg || "Couldn't load products.");
        setProducts(data.products);
        setStatus(data.products.length ? "" : "No products found.");
      })
      .catch(() => setStatus("Couldn't load products."));
  }, [catId]);

  return { products, status };
}
