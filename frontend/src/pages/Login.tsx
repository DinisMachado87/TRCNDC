import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { Field } from "../components/Field";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/Wallpaper";

export default function Login() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const { t } = useTranslation();

	async function handleSubmit(event: React.FormEvent) {
		event.preventDefault(); // stop the browser's own form submission
		setError(null);
		try {
			const outcome = await login(username, password);
			switch (outcome.status) {
				case "authenticated":
					navigate("/");
					break;
				// implement 2nd case 2 factor auth
			}
		} catch {
			setError("Invalid username or password");  // not saying WHICH for security
		}
	}

	return (
		<Wallpaper>
			<form onSubmit={handleSubmit} className="mx-auto mt-20 flex max-w-sm flex-col gap-3">
				<Field
					placeholder={t('auth.username')}
					value={username}
					onChange={setUsername} />
				<Field
					placeholder={t('auth.password')}
					type="password"
					value={password}
					onChange={setPassword} />
				{error && <p className="text-red-600">{error}</p>}
				<button
					className="rounded bg-blue-600 p-2 text-white">Log in</button>
			</form>
		</Wallpaper>
	);
}
