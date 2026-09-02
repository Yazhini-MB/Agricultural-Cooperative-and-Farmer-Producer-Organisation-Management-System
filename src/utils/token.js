const TOKEN_KEY = "jwt_token";

/**
 * Validates whether a token string is a well-formed, non-expired JWT.
 * @param {string} token
 * @returns {boolean}
 */
export const isTokenValid = (token) => {
  if (!token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }

  try {
    const payloadBase64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(payloadBase64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);

    if (!payload || typeof payload !== "object") {
      return false;
    }

    if (payload.exp && typeof payload.exp === "number") {
      const currentTime = Math.floor(Date.now() / 1000);
      if (payload.exp <= currentTime) {
        return false;
      }
    }

    return true;
  } catch (err) {
    return false;
  }
};

export const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  if (!isTokenValid(token)) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
};

export const setToken = (token) => {
  if (token && isTokenValid(token)) {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

