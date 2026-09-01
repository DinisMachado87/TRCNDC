import axios from "axios";

// Module-level, NOT React state.
// Interceptors are created once, outside the render cycle,
// so they cannot read a hook.
// The context writes here whenever the token changes.
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
	accessToken = token;
}

export const client = axios.create({
	baseURL: "/api",
	withCredentials: true,
});

// Attach the bearer token to every outgoing request that has one.
client.interceptors.request.use((config) => {
	if (accessToken) {
		config.headers.Authorization = `Bearer ${accessToken}`;
	}
	return config;
});

