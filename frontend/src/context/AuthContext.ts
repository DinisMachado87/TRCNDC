import { createContext, useContext } from "react";
import type { LoginOutcome, User } from "../api/types";

interface AuthValue {
	user: User | null;
	loading: boolean;
	login: (username: string, password: string) => Promise<LoginOutcome>;
	logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthValue | null>(null);


// The hook every consumer uses. Throwing here turns "used outside the provider"
// into a clear error instead of a null-dereference three components array.
export function useAuth() {
	const value = useContext(AuthContext);
	if (value === null) throw new Error("useAuth must be used inside <AuthProvider>");
	return value;
}
