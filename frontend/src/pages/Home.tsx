import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from 'react-i18next';
import Wallpaper from "../components/design-systems/Wallpaper";
import TaskBar from "../components/design-systems/TaskBar";
import DesktopIcon from "../components/design-systems/DesktopIcon";
import WindowManagerProvider from "../context/WindowManagerProvider";
import WindowLayer from "../components/desktop/WindowLayer";

export default function Home() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const { t } = useTranslation();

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
			<WindowManagerProvider>
				<div className="mx-auto pt-20 flex justify-between gap-3">
					<div className="px-5">
						<DesktopIcon icon="profile" label={t("home.profile")} />
						<DesktopIcon icon="chat" label={t("home.chat")} />
						<DesktopIcon icon="arcade" label={t("home.arcade")} />
						<DesktopIcon icon="terms" label={t("home.terms")} />
					</div>
				</div>
				<WindowLayer />
				<TaskBar handleLogout={handleLogout} timeZone={user.settings.timezone} />
			</WindowManagerProvider>
		</Wallpaper >
	);
}

