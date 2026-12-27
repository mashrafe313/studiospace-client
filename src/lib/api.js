import { fallbackStudios } from "./fallbackStudios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  let body = null;
  try { body = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok) {
    throw new Error(body?.message || `Request failed (${res.status})`);
  }
  return body;
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: "POST", body: JSON.stringify(data || {}) }),
  put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data || {}) }),
  patch: (path, data) => request(path, { method: "PATCH", body: JSON.stringify(data || {}) }),
  delete: (path) => request(path, { method: "DELETE" }),
};

// Studio reads fall back to the bundled starter catalogue if the API is
// unreachable, so the home and explore pages are never blank.
export async function fetchStudios(params = {}) {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== "All")
  ).toString();
  try {
    const res = await api.get(`/api/studios${qs ? `?${qs}` : ""}`);
    if (Array.isArray(res.data) && res.data.length) return res.data;
    if (params.email) return res.data || [];
    throw new Error("empty");
  } catch {
    if (params.email) return [];
    let rows = [...fallbackStudios];
    if (params.category && params.category !== "All") {
      rows = rows.filter((s) => s.category === params.category);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      rows = rows.filter((s) => `${s.title} ${s.location} ${s.category}`.toLowerCase().includes(q));
    }
    if (params.sort === "price-asc") rows.sort((a, b) => a.hourlyRate - b.hourlyRate);
    else if (params.sort === "price-desc") rows.sort((a, b) => b.hourlyRate - a.hourlyRate);
    else rows.sort((a, b) => b.rating - a.rating);
    if (params.limit) rows = rows.slice(0, Number(params.limit));
    return rows;
  }
}

export async function fetchStudio(id) {
  try {
    const res = await api.get(`/api/studios/${id}`);
    return res.data;
  } catch {
    return fallbackStudios.find((s) => s._id === id) || null;
  }
}
