import { Price } from "../ui.jsx";
import { useProducts, photo, onBadImage, toDetails } from "./products.js";

export default function CatTiles({ openProduct }) {
  const { products, status } = useProducts();
  const list = products.filter((p) => p.image).slice(0, 4);

  return (
    <div className="tiles">
      {list.map((p) => (
        <button type="button" className="tile" key={p.id} onClick={() => openProduct(p.id, null, toDetails(p))}>
          <img src={photo(p)} alt={p.name} onError={onBadImage} />
          <p>{p.name}</p>
          <div className="tp"><Price n={Number(p.cus_price)} big={14} small={10} /></div>
        </button>
      ))}
      {status && <p className="empty">{status}</p>}
    </div>
  );
}
