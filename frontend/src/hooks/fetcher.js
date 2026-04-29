const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export const fetcher = async (url, options = {}) => {
  const { body, ...customOptions } = options;

  const headers = {
    "Content-Type": "application/json",
    ...customOptions.headers,
  };

  const config = {
    ...customOptions,
    headers,
    // Automatically stringify the body if it's an object
    body: body ? JSON.stringify(body) : undefined,
  };

  const res = await fetch(`${API_BASE}${url}`, config);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(
      errorData.message || `Error ${res.status}: ${res.statusText}`,
    );
    error.status = res.status;
    throw error;
  }

  return res.json();
};
