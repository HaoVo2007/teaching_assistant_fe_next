import { ApiRequestError } from "./errors";
import { ApiResponse } from "./types";

const TOKEN_KEY = "token"
const TOKEN_CHANGE_EVENT = "teaching-assistant:token-change"

export function getToken() {
    if (typeof window === "undefined") return null
    return localStorage.getItem(TOKEN_KEY)
}

type TokenClaims = { user_id?: string; exp?: number; username?: string; email?: string }

function readClaims(token: string): TokenClaims | undefined {
    const payload = token.split(".")[1]
    if (!payload) return
    try {
        const binary = atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
        const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
        return JSON.parse(new TextDecoder().decode(bytes)) as TokenClaims
    } catch {
        return
    }
}

function isTokenExpired(token: string) {
    const expiresAt = readClaims(token)?.exp
    return typeof expiresAt !== "number" || expiresAt * 1000 <= Date.now()
}

export function getAccountId(token: string | null) {
    const id = token ? readClaims(token)?.user_id : undefined
    return typeof id === "string" ? id : undefined
}

export function getAccountName(token: string | null) {
    const claims = token ? readClaims(token) : undefined
    const username = typeof claims?.username === "string" ? claims.username.trim() : ""
    const email = typeof claims?.email === "string" ? claims.email.trim() : ""
    return username || email
}

export function subscribeToToken(callback: () => void) {
    function onStorage(event: StorageEvent) {
        if (event.key === TOKEN_KEY || event.key === null) callback()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener(TOKEN_CHANGE_EVENT, callback)
    return () => {
        window.removeEventListener("storage", onStorage)
        window.removeEventListener(TOKEN_CHANGE_EVENT, callback)
    }
}

export function getValidToken() {
    const token = getToken()
    return token && !isTokenExpired(token) ? token : null
}

export function hasValidToken() {
    return getValidToken() !== null
}

export function setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
    window.dispatchEvent(new Event(TOKEN_CHANGE_EVENT))
}

export function clearToken() {
    if (getToken() === null) return
    localStorage.removeItem(TOKEN_KEY)
    window.dispatchEvent(new Event(TOKEN_CHANGE_EVENT))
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