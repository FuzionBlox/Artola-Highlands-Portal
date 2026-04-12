import { create } from "zustand";

interface AuthState {
  token: string | null;
  ownerId: number | null;
  isAdmin: boolean;
  setToken: (token: string | null) => void;
  logout: () => void;
}

function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const useAuth = create<AuthState>((set) => {
  const token = localStorage.getItem("auth_token");
  let ownerId = null;
  let isAdmin = false;

  if (token) {
    const decoded = parseJwt(token);
    if (decoded) {
      ownerId = decoded.ownerId ?? decoded.id ?? null;
      isAdmin = !!decoded.isAdmin;
    }
  }

  return {
    token,
    ownerId,
    isAdmin,
    setToken: (newToken) => {
      if (newToken) {
        localStorage.setItem("auth_token", newToken);
        const decoded = parseJwt(newToken);
        set({
          token: newToken,
          ownerId: decoded?.ownerId ?? decoded?.id ?? null,
          isAdmin: !!decoded?.isAdmin,
        });
      } else {
        localStorage.removeItem("auth_token");
        set({ token: null, ownerId: null, isAdmin: false });
      }
    },
    logout: () => {
      localStorage.removeItem("auth_token");
      set({ token: null, ownerId: null, isAdmin: false });
    },
  };
});

export function getToken() {
  return localStorage.getItem("auth_token");
}
