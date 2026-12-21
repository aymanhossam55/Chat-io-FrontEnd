export class ApiError extends Error {
  constructor(message, status = 0, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, options = {}) {
  const { headers, body, ...rest } = options;
  let response;

  try {
    response = await fetch(path, {
      ...rest,
      credentials: "include",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers
      },
      ...(body !== undefined ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {})
    });
  } catch {
    throw new ApiError("Unable to connect to the server. Check your internet connection.", 0);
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
