import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Back, Logo } from "../ui.jsx";

/* ================= CREATE ACCOUNT ================= */
const FIELDS = [
  ["name", "Full name", "text", "name"],
  ["email", "Email address", "email", "email"],
  ["phone", "Mobile number", "tel", "tel"],
  ["password", "Password", "password", "new-password"],
  ["confirm", "Confirm password", "password", "new-password"],
];

export default function Signup() {
  const navigate = useNavigate();
  const onBack = () => navigate("/login");
  const [d, setD] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [msg, setMsg] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!d.name.trim()) return setMsg("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return setMsg("Enter a valid email address.");
    if (d.phone.replace(/\D/g, "").length < 8) return setMsg("Enter a valid mobile number.");
    if (d.password.length < 6) return setMsg("Password must be at least 6 characters.");
    if (d.password !== d.confirm) return setMsg("Passwords don't match.");
    setMsg("Sign up isn't available yet.");
  };

  return (
    <div className="screen auth">
      <header className="au-top"><button type="button" onClick={onBack} aria-label="Back"><Back /></button><Logo h={28} /></header>
      <form className="au-form" onSubmit={submit} noValidate>
        <h1>Create account</h1>
        {FIELDS.map(([key, label, type, auto]) => (
          <label key={key}>{label}
            <input type={type} autoComplete={auto} value={d[key]} onChange={(e) => setD({ ...d, [key]: e.target.value })} />
          </label>
        ))}
        <div className="au-err" role="alert">{msg}</div>
        <button className="au-main" type="submit">Create account</button>
        <p className="au-join">Already have an account? <button type="button" onClick={onBack}>Log in</button></p>
      </form>
    </div>
  );
}
