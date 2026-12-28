const INITIAL_URL = "https://lovemeint.com/api/initial.php";
const AGENT_ID = 1;
const REGION_ID = 1;

const tokenFromStorage = () => {
  try {
    return localStorage.getItem("loveme_token") || sessionStorage.getItem("loveme_token");
  } catch {
    return null;
  }
};

const toState = (item) => ({
  id: String(item.stateId ?? item.state_id ?? item.id ?? ""),
  name: String(item.stateName ?? item.state_name ?? item.name ?? item.label ?? ""),
  regionId: String(item.stateReg ?? item.regionId ?? item.region_id ?? ""),
});

const toCountry = (item) => ({
  id: String(item.countryId ?? item.country_id ?? item.id ?? ""),
  name: String(item.countryName ?? item.country_name ?? item.name ?? item.label ?? ""),
});

export async function fetchInitialOptions(countryId) {
  const token = tokenFromStorage();
  if (!token) throw new Error("Please log in again");

  const res = await fetch(INITIAL_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      agentId: AGENT_ID,
      ...(countryId ? { countryId } : {}),
    }),
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(data.msg || data.message || "Couldn't load states");
  }

  const states = (Array.isArray(data.state) ? data.state : [])
    .map(toState)
    .filter((option) =>
      option.id && option.name &&
      (!option.regionId || option.regionId === String(REGION_ID))
    );

  const unique = (options) => [...new Map(options.map((option) => [option.id, option])).values()];
  const countryItems = Array.isArray(data.country)
    ? data.country
    : Array.isArray(data.countries) ? data.countries : [];
  const countries = countryItems
    .map(toCountry)
    .filter((option) => option.id && option.name);
  const payment = Array.isArray(data.payment) ? data.payment : [];
  const shippingAmount = Number(payment[0]?.amount);

  return {
    countries: unique(countries),
    states: unique(states),
    shippingAmount: Number.isFinite(shippingAmount) ? shippingAmount : 0,
  };
}
