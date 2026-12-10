import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { client } from "../api/client";
import Field from "../components/design-systems/Field";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/design-systems/Wallpaper";
import Window from "../components/design-systems/Window";
import Button from "../components/design-systems/Button";
import ErrorMessage from "../components/design-systems/ErrorMessage";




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
			<div className="mx-auto mt-20 max-w-sm">
				<Window variant="default" title={t("auth.register")} onHelp={() => console.log("send help")}>

					<form
						onSubmit={handleSubmit}
						className="p-3 flex flex-col gap-2" >
						<Field
							label={t("auth.username")}
							value={username}
							onChange={setUsername} />
						<Field
							label={t("auth.email")}
							type="email"
							value={email}
							onChange={setEmail} />
						<Field
							label={t("auth.password")}
							type="password"
							value={password}
							onChange={setPassword} />
						{/* maybe add confirm password? */}
						{/* check bug for repeatin error messages */}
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
				</Window>
			</div>
		</Wallpaper >
	);
}
