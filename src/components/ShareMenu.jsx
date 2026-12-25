import { useState } from "react";
import { SHOP } from "../data.js";

/* ================= SHARE MENU ================= */
export default function ShareMenu({ product, close }) {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const text = `${product.title} - ${SHOP.name}`;
  const u = encodeURIComponent(url), t = encodeURIComponent(text);
  const canNative = typeof navigator !== "undefined" && !!navigator.share;
  const opts = [
    { id: "wa", label: "WhatsApp", ch: "W", href: `https://wa.me/?text=${t}%20${u}` },
    { id: "fb", label: "Facebook", ch: "f", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "x", label: "X", ch: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: "pin", label: "Pinterest", ch: "P", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
    { id: "tg", label: "Telegram", ch: "T", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "mail", label: "Email", ch: "@", href: `mailto:?subject=${t}&body=${u}` },
  ];
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    setCopied(true); setTimeout(() => { setCopied(false); close(); }, 900);
  };
  return (
    <>
      <div className="sm-back" onClick={close} />
      <div className="sharemenu" role="menu">
        {canNative && (
          <button onClick={() => { navigator.share({ title: product.title, text, url }).catch(() => {}); close(); }}>
            <i className="sm-more">↗</i>More apps…
          </button>
        )}
        {opts.map((o) => (
          <a key={o.id} href={o.href} target="_blank" rel="noreferrer" onClick={close}>
            <i className={`sm-${o.id}`}>{o.ch}</i>{o.label}
          </a>
        ))}
        <button onClick={copy}><i className="sm-copy">⧉</i>{copied ? "Link copied ✓" : "Copy Link"}</button>
      </div>
    </>
  );
}
