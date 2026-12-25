import { Back } from "../ui.jsx";

export default function Top({ title, back }) {
  return (
  <header className="sub">
    {back ? <button onClick={back} aria-label="Back"><Back /></button> : <span />}
    <h2>{title}</h2>
    <span />
  </header>
  );
}
