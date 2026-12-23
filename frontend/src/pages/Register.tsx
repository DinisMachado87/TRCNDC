import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { client } from "../api/client";
import Field from "../components/design-systems/Field";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/design-systems/Wallpaper";
import Button from "../components/design-systems/Button";
import ErrorMessage from "../components/design-systems/ErrorMessage";
import WindowFrame from "../components/design-systems/WindowFrame";




export default function Register() {
	const navigate = useNavigate();
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const { t } = useTranslation();


	async function handleSubmit(event: React.FormEvent) {
		event.preventDefault();
		setError(null);
		setFieldErrors({});
		const missing: Record<string, string> = {};
		if (!username.trim()) missing.username = t("auth.required");
		if (!email.trim()) missing.email = t("auth.required");
		if (!password.trim()) missing.password = t("auth.required");
		if (Object.keys(missing).length > 0) {
			setFieldErrors(missing);
			return;
		}
		try {
			// Straight to the endpoint, NOT through AuthContext -- registering is not a session.
			await client.post("/auth/register/", { username, email, password });
			navigate("/login");
		} catch (err) {
			// 400 = the backend rejected some fields. DRF sends a list of messages per field:
			// {"username": ["Already exists."]} -> {"username": "Already exists."}
			// We keep the field names so each Field shows its own error.
			// Anything else (server down, 500) gets one general message.
			if (axios.isAxiosError(err) && err.response?.status === 400) {
				setFieldErrors(Object.fromEntries(
					Object.entries(err.response.data).map(([field, msgs]) => [field, [msgs].flat().join(" ")])
				));
			} else {
				setError(t("auth.registerError"));
			}
		}
	}

	return (
		<Wallpaper>
			<div className="mx-auto mt-20 max-w-sm">
				<WindowFrame size="compact" variant="default" title={t("auth.register")} onHelp={() => console.log("send help")}>

					<form
						onSubmit={handleSubmit}
						className="p-3 flex flex-col" >
						<Field
							label={t("auth.username")}
							value={username}
							onChange={setUsername}
							error={fieldErrors.username}
						/>

						<Field
							label={t("auth.email")}
							type="email"
							value={email}
							onChange={setEmail}
							error={fieldErrors.email}
						/>
						<Field
							label={t("auth.password")}
							type="password"
							value={password}
							onChange={setPassword}
							error={fieldErrors.password}
						/>
						{/* maybe add confirm password? */}
						<ErrorMessage>{error}</ErrorMessage>
						<div className="flex justify-end gap-1">
							<Button
								type="submit" variant="primary">{t("auth.register")}
							</Button>
							<Button
								type="button" variant="default" onClick={() => navigate("/login")}>{t("auth.login")}
							</Button>
						</div>
					</form>
				</WindowFrame>
			</div>
		</Wallpaper >
	);
}
