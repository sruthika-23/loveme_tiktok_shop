const KEY = "loveme_agent_id";
const DEFAULT_AGENT_ID = 1; // used by sessions that logged in before the id was saved

/* Saved next to the token, so both last equally long. */
export function saveAgentId(id, storage) {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  if (id) storage.setItem(KEY, String(id));
  else console.warn("Login response has no session.ADMIN_ID; using the default agent id");
}

export function getAgentId() {
  try {
    return Number(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)) || DEFAULT_AGENT_ID;
  } catch {
    return DEFAULT_AGENT_ID;
  }
}
