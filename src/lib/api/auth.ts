import { ApiRequestError } from "./errors";
import { ApiResponse } from "./types";

const TOKEN_KEY = "token"

export function getToken() {
    if (typeof window === "undefined") return null
    return localStorage.getItem(TOKEN_KEY)
}

function isTokenExpired(token: string) {
    const parts = token.split(".")
    if (parts.length < 2) return false
    try {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number }
        if (typeof payload.exp !== "number") return false
        return payload.exp * 1000 <= Date.now()
    } catch {
        return false
    }
}

export function hasValidToken() {
    const token = getToken()
    return Boolean(token && !isTokenExpired(token))
}

export function setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
    if (typeof window === "undefined") return
    localStorage.removeItem(TOKEN_KEY)
}

export type LoginRequest = {
    email: string;
    password: string;
}

export type LoginResponse = {
    token: string;
    user: {
        id: string;
        username: string;
        email: string;
        role: string;
    }
}

export async function login(request: LoginRequest) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        body: JSON.stringify(request),
        headers: {
            "Content-Type": "application/json",
        },
    });

    const result = await response.json() as ApiResponse<LoginResponse>;
    if (!result.success) {
        throw new ApiRequestError(result.message, result.error.code);
    }
    return result.data;
}