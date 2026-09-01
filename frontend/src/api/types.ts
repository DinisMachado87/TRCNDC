export interface Profile {
	display_name: string;
}

export interface Settings {
	timezone: string;        // IANA name, e.g. "Europe/Lisbon".
}

export interface User {
	id: number;
	username: string;
	email: string;
	profile: Profile;
	settings: Settings;
	two_factor_enabled: boolean;   // always false in phase 0;
}

// A discriminated union: `status` is the tag that tells TypeScript which
// variant it holds.
export type LoginOutcome =
	| { status: "authenticated"; access: string }
	| { status: "2fa_required"; ticket: string };
