import { useEffect, useRef, useState } from "react";
import { BANNERS } from "../data.js";

/* ---------- sliding banners ---------- */
export default function Banners({ onOpen }) {
  const n = BANNERS.length;
  const [i, setI] = useState(0);
  const x0 = useRef(null);
  const hold = useRef(false);
  useEffect(() => {
    const t = setInterval(() => !hold.current && setI((v) => (v + 1) % n), 3500);
    return () => clearInterval(t);
  }, [n]);
  return (
    <div className="banners"
      onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)}
      onTouchStart={(e) => { hold.current = true; x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        hold.current = false;
        const d = e.changedTouches[0].clientX - x0.current;
        if (Math.abs(d) > 40) setI((v) => (v + (d < 0 ? 1 : -1) + n) % n);
      }}>
      <div className="b-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {BANNERS.map((b) => (
          <button key={b.id} className="b-slide" onClick={() => onOpen(b)}>
            <img src={b.image} alt={b.title} />
            <div className="b-txt"><small>{b.tag}</small><h3>{b.title}</h3><span>{b.sub}</span></div>
          </button>
        ))}
      </div>
      <div className="b-dots">{BANNERS.map((b, k) => <i key={b.id} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>
    </div>
  );
}
