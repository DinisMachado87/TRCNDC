import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/design-systems/Wallpaper";
import TaskBar from "../components/design-systems/TaskBar";


export default function Home() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const { i18n, t } = useTranslation();

	async function handleLogout() {
		await logout();
		navigate("/login");
	}

	if (!user) {
		return (
			<div className="mx-auto mt-20 flex max-w-sm flex-col gap-3">
				<h1 className="text-xl">{t('home.unlogged')}</h1>
				<Link to="/login" className="text-blue-600">Log in</Link>
			</div>
		);
	}

	return (
		<Wallpaper>
			<div className="mx-auto mt-20 flex max-w-sm flex-col gap-3">
				<h1 className="text-xl">{t('home.greeting')} {user.username}</h1>
				<p className="text-sm text-gray-600">
					{user.email} · {user.settings.timezone}
				</p>
				<button onClick={handleLogout} className="rounded bg-blue-600 p-2 text-white">
					{t('auth.logout')}
				</button>
				{/* this will be a component soon, just testing now */}
				<select
					aria-label="Language"
					value={i18n.resolvedLanguage}
					onChange={(e) => i18n.changeLanguage(e.target.value)}
				>
					<option value="en">EN</option>
					<option value="pt">PT</option>
					<option value="fr">FR</option>
				</select>
			</div>
			<TaskBar />
		</Wallpaper>
	);
}

