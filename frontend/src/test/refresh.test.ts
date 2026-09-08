import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { client, setAccessToken } from "../api/client";
import { server } from "./server";

describe("the refresh interceptor", () => {
	it("refreshes once for concurrent 401s", async () => {
		// Rotation makes a refresh token single-use: a second refresh would replay the
		// token the first one just invalidated, get 401, and log the user out.
		let refreshes = 0;
		let meCalls = 0;

		server.use(
			http.get("/api/auth/me/", () => {
				meCalls += 1;
				// 401 until a refresh has happened, so both callers start out failing.
				return refreshes === 0
					? HttpResponse.json({ detail: "expired" }, { status: 401 })
					: HttpResponse.json({ username: "alice" });
			}),
			http.post("/api/auth/refresh/", () => {
				refreshes += 1;
				return HttpResponse.json({ access: "new-token" });
			}),
		);

		setAccessToken("stale-token");
		const results = await Promise.all([
			client.get("/auth/me/"),
			client.get("/auth/me/"),
			client.get("/auth/me/"),
		]);

		expect(refreshes).toBe(1); // not three
		expect(results.every((r) => r.status === 200)).toBe(true);
		expect(meCalls).toBe(6); // three failures, then three retries
		setAccessToken(null);
	});
});
