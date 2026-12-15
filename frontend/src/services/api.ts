import type { ApiStatusResponse } from "../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

export async function fetchApiStatus(token?: string): Promise<ApiStatusResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/status`, { headers });
  if (!response.ok) {
    throw new Error(`API status request failed (${response.status})`);
  }
  return response.json() as Promise<ApiStatusResponse>;
}
