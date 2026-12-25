import { useNavigate } from "react-router-dom";

export default function useOpenProduct() {
  const navigate = useNavigate();
  return (pid, vid, item) => navigate(`/product/${pid}${vid ? `?v=${vid}` : ""}`, { state: { item } });
}
