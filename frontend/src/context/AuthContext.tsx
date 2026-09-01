import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import { client, setAccessToken } from "../api/client";
import type { LoginOutcome, User } from "../api/types";

interface AuthValue {
	user: User | null;
	loading: boolean;
	login: (username: string, password: string) => Promise<LoginOutcome>;
	logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const attempted = useRef(false);

	async function login(username: string, password: string): Promise<LoginOutcome> {
		// A wrong password throws here (401) and is the caller's to catch.
		const { data } = await client.post<LoginOutcome>("/auth/login", { username, password });

		if (data.status === "authenticated") {
			setAccessToken(data.access);
			const me = await client.get<User>("/auth/me");
			setUser(me.data);
		}
		return data;
	}

	async function logout() {
		await client.post("/auth/logout");
		setAccessToken(null);
		setUser(null);
	}


	useEffect(() => {
		if (attempted.current) return;
		attempted.current = true;
		// Runs once, on mount. The refresh cookie is the only credential that survived
		// the reload; if it is still valid we get an access token back without a password.
		(async () => {
			try {
				const { data } = await client.post<{ access: string }>("/auth/refresh");
				setAccessToken(data.access);
				const me = await client.get<User>("/auth/me");
				setUser(me.data);
			} catch {
				// No cookie, expired, or blacklisted. Not an error -- it means "logged out".
				setAccessToken(null);
				setUser(null);
			} finally {
				setLoading(false);
			}
		})();
	}, []);

	return (
		<AuthContext.Provider value={{ user, loading, login, logout }}>
			{children}
		</AuthContext.Provider>
	);
}

// The hook every consumer uses. Throwing here turns "used outside the provider"
// into a clear error instead of a null-dereference three components array.
export function useAuth() {
	const value = useContext(AuthContext);
	if (value === null) throw new Error("useAuth must be used inside <AuthProvider>");
	return value;
}
