export class ApiError extends Error {
  constructor(message, status = 0, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

function resolveApiUrl(path) {
  if (!import.meta.env.DEV) return path;

  const baseUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
  if (!baseUrl || baseUrl === "/api") return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (baseUrl.endsWith("/api") && normalizedPath.startsWith("/api/")) {
    return `${baseUrl}${normalizedPath.slice(4)}`;
  }
  return `${baseUrl}${normalizedPath}`;
}

export async function apiRequest(path, options = {}) {
  const { headers, body, ...rest } = options;
  const maxRetries = [502, 503, 504].includes(options.expectedStatus) ? 2 : 2;
  let response;
  let lastNetworkError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20_000);
    try {
      response = await fetch(resolveApiUrl(path), {
        ...rest,
        credentials: "include",
        signal: controller.signal,
        headers: {
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...headers
        },
        ...(body !== undefined ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {})
      });
      if (![502, 503, 504].includes(response.status) || attempt === maxRetries) break;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    } catch (error) {
      lastNetworkError = error;
      if (error.name === "AbortError") {
        throw new ApiError("The server took too long to respond. Please try again.", 504);
      }
      if (attempt === maxRetries) break;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  if (!response) {
    throw new ApiError(
      lastNetworkError ? "Unable to connect to the server. Check your internet connection." : "Server unavailable. Please try again.",
      503
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError("The server returned an unexpected response.", response.status);
    }
  }

  if (!response.ok) {
    const validationMessage = Array.isArray(data?.errors)
      ? data.errors.map((error) => error.msg || error.message).filter(Boolean).join(" ")
      : null;
    throw new ApiError(
      validationMessage || data?.message || data?.error || "Something went wrong. Please try again.",
      response.status,
      Array.isArray(data?.errors) ? data.errors : []
    );
  }

  return data;
}

export function getFieldErrors(error) {
  const result = {};
  if (!error?.errors) return result;

  for (const item of error.errors) {
    const field = item.field || item.path || item.param;
    if (!field) continue;
    const message = item.msg || item.message;
    if (message) result[field] = message;
  }

  return result;
}

export function getAuthErrorMessage(error) {
  if (error.status === 401) return "Incorrect credentials";
  if (error.status === 403) return "Please verify your email first";
  if (error.status === 409) return "An account with this email, username, or phone already exists";
  if (error.status === 429) return "Too many requests. Please wait and try again";
  if ([502, 503, 504].includes(error.status)) return "Server unavailable. Please try again";
  if (error.status === 400) return null;
  return error.message || "Something went wrong";
}
