import { jwtDecode } from "jwt-decode";

export interface TokenUser {
  prenom?: string;
  nom?: string;
  email?: string;
}

interface JwtPayload {
  firstName?: string;
  name?: string;
  lastName?: string;
  email?: string;
  prenom?: string;
  nom?: string;
}

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function getUserFromToken(): TokenUser | null {
  const token = getStoredAccessToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return {
      prenom: decoded.prenom || decoded.firstName,
      nom: decoded.nom || decoded.lastName || decoded.name,
      email: decoded.email,
    };
  } catch {
    return null;
  }
}