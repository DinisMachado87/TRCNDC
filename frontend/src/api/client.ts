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

const REFRESH_PATH = "/auth/refresh/";

// At most one refresh in flight. Rotation makes each refresh token single-use, so two
// concurrent 401s starting two refreshes means the second replays a token the first just
// invalidated: 401, and the user is logged out for no reason. Everyone awaits the same
// promise instead.
let refreshing: Promise<string> | null = null;

function refreshOnce(): Promise<string> {
	if (!refreshing) {
		refreshing = client
			.post<{ access: string }>(REFRESH_PATH)
			.then(({ data }) => {
				accessToken = data.access;
				onRefreshed?.(data.access);
				return data.access;
			})
			.finally(() => {
				// Cleared once settled, so the next 401 starts a fresh attempt rather
				// than awaiting a promise that already failed.
				refreshing = null;
			});
	}
	return refreshing;
}

client.interceptors.response.use(
	(response) => response,
	async (error) => {
		const original = error.config;

		if (
			error.response?.status !== 401 ||
			original._retry ||
			original.url === REFRESH_PATH
		) {
			return Promise.reject(error);
		}

		original._retry = true;
		try {
			await refreshOnce();
			return client(original);
		} catch {
			accessToken = null;
			return Promise.reject(error);
		}
	},
);

