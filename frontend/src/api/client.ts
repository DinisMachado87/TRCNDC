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

// Set by the provider so the interceptor can push a refreshed token back into React.
let onRefreshed: ((token: string) => void) | null = null;
export function setOnRefreshed(fn: (token: string) => void) {
	onRefreshed = fn;
}

client.interceptors.response.use(
	(response) => response,
	async (error) => {
		const original = error.config;

		if (
			error.response?.status !== 401 ||
			original._retry ||
			original.url === "/auth/refresh"
		) {
			return Promise.reject(error);
		}

		original._retry = true;
		try {
			const { data } = await client.post<{ access: string }>("/auth/refresh");
			accessToken = data.access;
			onRefreshed?.(data.access);
			return client(original);
		} catch {
			accessToken = null;
			return Promise.reject(error);
		}
	},
);

