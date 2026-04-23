const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://homework-api.noevchanmakara.site";

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiRequest(path, { method = "GET", body, token, cache } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    cache,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await readJson(response);

  if (!response.ok) {
    throw new ApiError(
      data?.message ?? `Request failed with status ${response.status}`,
      response.status,
      data
    );
  }

  return data;
}

export async function loginUser(credentials) {
  const data = await apiRequest("/api/v1/auths/login", {
    method: "POST",
    body: credentials,
    cache: "no-store",
  });

  return data.payload;
}

export async function registerUser(payload) {
  const data = await apiRequest("/api/v1/auths/register", {
    method: "POST",
    body: payload,
    cache: "no-store",
  });

  return data.payload;
}

export async function getCurrentUser(token) {
  const data = await apiRequest("/api/v1/users/me", {
    token,
    cache: "no-store",
  });

  return data.payload;
}

export function getApiErrorMessage(error) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
