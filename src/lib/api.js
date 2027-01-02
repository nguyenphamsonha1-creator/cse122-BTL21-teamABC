export const DEFAULT_API_BASE_URL = "/api";
export const DEFAULT_TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(message, { status = null, code = "UNKNOWN_ERROR", data = null, cause } = {}) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/**
 * Lấy địa chỉ gốc của API từ VITE_API_URL, mặc định `/api` (dùng Vite proxy khi dev).
 */
export function getApiBaseUrl(override) {
  const raw = override !== undefined ? override : import.meta.env?.VITE_API_URL;
  if (typeof raw !== "string") return DEFAULT_API_BASE_URL;
  const trimmed = raw.trim();
  if (!trimmed) return DEFAULT_API_BASE_URL;
  return trimmed.replace(/\/+$/, "");
}

function buildUrl(path, baseUrl) {
  const normalizedBase = getApiBaseUrl(baseUrl);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

function toTransportError(cause, { timedOut, aborted, timeoutMs }) {
  if (timedOut) {
    return new ApiError(`Yêu cầu vượt quá thời gian chờ (${timeoutMs} ms).`, {
      status: null,
      code: "TIMEOUT",
      cause,
    });
  }
  if (aborted) {
    return new ApiError("Yêu cầu API đã bị hủy.", {
      status: null,
      code: "ABORTED",
      cause,
    });
  }
  return new ApiError("Không thể kết nối tới máy chủ API.", {
    status: null,
    code: "NETWORK_ERROR",
    cause,
  });
}

function parseJsonBody(text, status) {
  if (!text.trim()) return null;
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new ApiError(
      `Phản hồi từ server không phải JSON hợp lệ (HTTP ${status}).`,
      { status, code: "INVALID_JSON", data: text, cause },
    );
  }
}

/**
 * Gửi request tới API backend qua fetch, ném ApiError cho lỗi HTTP, lỗi mạng,
 * timeout, tự hủy và phản hồi không phải JSON hợp lệ.
 */
export async function apiRequest(
  path,
  {
    method = "GET",
    body,
    headers,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
    baseUrl,
  } = {},
) {
  const url = buildUrl(path, baseUrl);
  const requestHeaders = new Headers(headers);
  let serializedBody;

  if (body !== undefined) {
    if (!requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json");
    }
    serializedBody = typeof body === "string" ? body : JSON.stringify(body);
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort(signal.reason);
  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  try {
    let response;
    try {
      response = await fetch(url, {
        method,
        headers: requestHeaders,
        body: serializedBody,
        signal: controller.signal,
      });
    } catch (cause) {
      throw toTransportError(cause, {
        timedOut,
        aborted: controller.signal.aborted,
        timeoutMs,
      });
    }

    if (response.status === 204 || response.status === 205) {
      if (!response.ok) {
        throw new ApiError(
          `Yêu cầu API thất bại (HTTP ${response.status} ${response.statusText || ""})`.trim(),
          { status: response.status, code: "HTTP_ERROR", data: null },
        );
      }
      return null;
    }

    let text;
    try {
      text = await response.text();
    } catch (cause) {
      throw toTransportError(cause, {
        timedOut,
        aborted: controller.signal.aborted,
        timeoutMs,
      });
    }

    if (!response.ok) {
      let errorData = null;
      if (text.trim()) {
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = text;
        }
      }

      const message =
        (errorData && typeof errorData === "object" && errorData.message) ||
        `Yêu cầu API thất bại (HTTP ${response.status} ${response.statusText || ""})`.trim();

      throw new ApiError(message, {
        status: response.status,
        code: "HTTP_ERROR",
        data: errorData,
      });
    }

    return parseJsonBody(text, response.status);
  } finally {
    if (timer !== null) clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

export function apiGet(path, options) {
  return apiRequest(path, { ...options, method: "GET" });
}

export function apiPost(path, body, options) {
  return apiRequest(path, { ...options, method: "POST", body });
}

export function apiPatch(path, body, options) {
  return apiRequest(path, { ...options, method: "PATCH", body });
}

export function apiDelete(path, options) {
  return apiRequest(path, { ...options, method: "DELETE" });
}
