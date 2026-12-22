import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useTranslation } from 'react-i18next';
import Field from "../components/design-systems/Field";
import Wallpaper from "../components/design-systems/Wallpaper";
import Window from "../components/design-systems/Window";
import Button from "../components/design-systems/Button";
import ErrorMessage from "../components/design-systems/ErrorMessage";
import LanguageSwitcher from "../components/design-systems/LanguageSwitcher";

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
			setError(t("auth.error"));  // not saying WHICH for security
		}
	}

	return (
		<Wallpaper>
			<div className="mx-auto mt-20 max-w-sm">
				{/* TODO: implement window button functions */}
				<Window variant="default" title={t("auth.login")} onHelp={() => console.log("send help")}>
					<form onSubmit={handleSubmit} className="p-3 flex flex-col gap-2">
						<Field
							label={t("auth.username")}
							value={username}
							onChange={setUsername} />
						<Field
							label={t("auth.password")}
							type="password"
							value={password}
							onChange={setPassword} />
						<Field
							label={t("auth.2FA")}
							type="2FA"
							value="placeholder"
							onChange={() => { }} />
						{/* Conditional rendering moved to inside the component*/}
						<ErrorMessage>{error}</ErrorMessage>
						<div className="flex justify-between gap-1">
							<LanguageSwitcher />
							<div className="flex gap-1">
								<Button
									type="submit" variant="primary">{t("auth.login")}
								</Button>
								<Button
									type="button" variant="default" onClick={() => navigate("/register")}>{t("auth.register")}
								</Button>
							</div>
						</div>
					</form>
				</Window>
			</div>
		</Wallpaper>
	);
}
