/** Turns any API/axios error into a single user-facing sentence. */
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (!error.response) {
    return error.request ? "Cannot reach the server. Check your connection and try again." : error.message || fallback;
  }
  const data = error.response.data || {};
  if (error.response.status === 422 && data.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first[0]) return first[0];
  }
  if (error.response.status === 429) return "Too many attempts. Please wait a minute and try again.";
  return data.message || fallback;
}

/** Laravel validation errors as { field: "message" }. */
export function fieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!errors) return {};
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)]));
}
