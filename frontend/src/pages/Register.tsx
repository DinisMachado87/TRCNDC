import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { client } from "../api/client";
import Field from "../components/design-systems/Field";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/design-systems/Wallpaper";



export default function Register() {
	const navigate = useNavigate();
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const { t } = useTranslation();

	async function handleSubmit(event: React.FormEvent) {
		event.preventDefault();
		setError(null);
		try {
			// Straight to the endpoint, NOT through AuthContext -- registering is not a session.
			await client.post("/auth/register/", { username, email, password });
			navigate("/login");
		} catch (err) {
			// DRF returns {"username": ["A user with that username already exists."]}
			const data = axios.isAxiosError(err) ? err.response?.data : undefined;
			setError(Object.values(data ?? {}).flat().join(" ") || "Registration failed");
		}
	}

	return (
		<Wallpaper>
			<form
				onSubmit={handleSubmit}
				className="mx-auto mt-20 flex max-w-sm flex-col gap-3" >
				<Field
					placeholder={t("auth.username")}
					value={username}
					onChange={setUsername} />
				<Field
					placeholder={t("auth.email")}
					type="email"
					value={email}
					onChange={setEmail} />
				<Field
					placeholder={t("auth.password")}
					type="password"
					value={password}
					onChange={setPassword} />
				{error && <p className="text-red-600">{error}</p>}
				<button
					className="rounded bg-blue-600 p-2 text-white">Register</button>
			</form>
		</Wallpaper>
	);
}
