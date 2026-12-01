export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export async function getAuthHeaders(user) {
  const headers = { "Content-Type": "application/json" };
  if (user) {
    const token = await user.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function authenticatedFetch(user, path, options = {}) {
  const headers = await getAuthHeaders(user);
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  if (response.status !== 401 || !user) return response;

  const refreshedToken = await user.getIdToken(true);
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
      Authorization: `Bearer ${refreshedToken}`,
    },
  });
}
