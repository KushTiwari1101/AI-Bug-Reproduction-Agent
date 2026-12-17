export const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

export const listReports = () => request("/reports");
export const getHealth = () => request("/health");
export const getReport = (id) => request(`/reports/${id}`);
export const createReport = (report) =>
  request("/reports", { method: "POST", body: JSON.stringify(report) });
export const startInvestigation = (id) =>
  request(`/reports/${id}/investigate`, { method: "POST" });
export const runTestCase = (id) =>
  request(`/test-cases/${id}/runs`, { method: "POST" });
