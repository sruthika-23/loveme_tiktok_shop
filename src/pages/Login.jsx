import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaTiktok } from "react-icons/fa6";
import { Logo } from "../ui.jsx";
import { useStore } from "../store.jsx";
import { saveAgentId } from "../agent.js";

const savedEmail = () => { try { return localStorage.getItem("loveme_email") || ""; } catch { return ""; } };
const SOCIAL_ACCOUNTS = {
  google: ["abc@gmail.com", "loveme@gmail.com", "xyz@example.com"],
  tiktok: ["abc.beauty@tiktok.com", "loveme.fan@tiktok.com", "xyz.shop@tiktok.com"],
};

export default function Login() {
  const { login } = useStore();
  const navigate = useNavigate();
  const onSignup = () => navigate("/signup");
  const [email, setEmail] = useState(savedEmail);
  const [remember, setRemember] = useState(() => !!savedEmail());
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [provider, setProvider] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setMsg("Enter a valid email address.");
    if (!password) return setMsg("Enter your password.");
    setMsg("Logging in…");
    try {
      const res = await fetch("https://lovemeint.com/api/auth.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login_module: 1, email: email.trim(), password, rememberme: remember ? 1 : 0 }),
      });
      const data = await res.json();
      if (!data.ok || !data.token) return setMsg("This email or password is not allowed to log in.");
      localStorage.removeItem("loveme_token");
      sessionStorage.removeItem("loveme_token");
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem("loveme_token", data.token);
      saveAgentId(data.session?.ADMIN_ID, storage);
    } catch {
      return setMsg("Couldn't reach the server. Check your connection and try again.");
    }
    try {
      if (remember) localStorage.setItem("loveme_email", email.trim());
      else localStorage.removeItem("loveme_email");
    } catch { /* storage blocked */ }
    login(email.trim());
  };

  return (
    <div className="screen auth">
      <header className="au-arch"><Logo h={44} /></header>
      <form className="au-form" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>
        <p className="au-sub">Log in to see your profile and orders.</p>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <div className="au-pass">
          <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>
        <div className="au-row">
          <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
          <button type="button" onClick={() => setMsg("Password reset isn't set up yet.")}>Forgot password?</button>
        </div>
        <div className="au-err" role="alert">{msg}</div>
        <button className="au-main" type="submit">Log in</button>
        <button className="au-social" type="button" onClick={() => setMsg("Google login isn't available yet.")}>
          <FcGoogle size={18} />Continue with Google
        </button>
        <button className="au-social" type="button" onClick={() => setMsg("TikTok login isn't available yet.")}>
          <FaTiktok size={16} />Continue with TikTok
        </button>
        <p className="au-join">New to LoveMe? <button type="button" onClick={onSignup}>Create an account</button></p>
      </form>
      {provider && (
        <div className="au-chooser" role="dialog" aria-modal="true" aria-labelledby="chooser-title">
          <button className="au-chooser-back" type="button" aria-label="Close" onClick={() => setProvider(null)} />
          <div className="au-chooser-sheet">
            <div className="au-chooser-top">
              <div>{provider === "google" ? <FcGoogle size={22} /> : <FaTiktok size={20} />}</div>
              <h2 id="chooser-title">Choose an account</h2>
              <button type="button" aria-label="Close" onClick={() => setProvider(null)}>×</button>
            </div>
            <p>Choose an example account to continue with {provider === "google" ? "Google" : "TikTok"}.</p>
            {SOCIAL_ACCOUNTS[provider].map((account) => (
              <button className="au-account" key={account} type="button" onClick={() => login(account)}>
                <span>{account.slice(0, 1).toUpperCase()}</span>
                <div><b>{account.split("@")[0].replace(/[._-]+/g, " ")}</b><small>{account}</small></div>
                <i>→</i>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
