import { useNavigate } from "react-router-dom";
import { useCategories } from "../category.js";

export default function CategoryFolders() {
  const navigate = useNavigate();
  const { categories, status } = useCategories();
  const all = { id: "0", name: "All", short: "ALL", productCount: null };
  const folders = [all, ...categories];

  return (
    <section className="category-folders">
      <h2>Shop by category</h2>
      <div className="folder-grid">
        {folders.map((category) => (
          <button
            type="button"
            className="folder-card"
            key={category.id}
            onClick={() => navigate(`/product/${encodeURIComponent(category.id === "0" ? "all" : category.name)}`)}
          >
            <span className="folder">
              <span className="folder-tab" />
              <span className="folder-mark">{category.short || category.name.slice(0, 2).toUpperCase()}</span>
              {category.productCount > 0 && (
                <span className="folder-count">{category.productCount}</span>
              )}
            </span>
            <span className="folder-name">{category.name}</span>
            <small>
              {category.id === "0"
                ? "All products"
                : `${category.productCount} ${category.productCount === 1 ? "product" : "products"}`}
            </small>
          </button>
        ))}
      </div>
      {status && <p className="empty">{status}</p>}
    </section>
  );
}