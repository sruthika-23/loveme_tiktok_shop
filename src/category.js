import { useEffect, useState } from "react";

const CATEGORY_URL = "https://lovemeint.com/api/category.php";
const tokenFromStorage = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  } catch {
    return null;
  }
};

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("Loading categories…");

  useEffect(() => {
    const token = tokenFromStorage();
    fetch(CATEGORY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ get_category: "1" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok || !Array.isArray(data.categories)) {
          return setStatus(data.msg || "Couldn't load categories.");
        }
        const list = data.categories
  .map((item) => ({
    id: String(item.catId ?? ""),
    name: String(item.catName || "").trim(),
    productCount: Number(item.product_count) || 0,
  }))
  .filter((category) => category.id && category.name);
        setCategories(list);
        setStatus(list.length ? "" : "No categories found.");
      })
      .catch(() => setStatus("Couldn't load categories."));
  }, []);

  return { categories, status };
}
