import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Wallpaper from "../components/design-systems/Wallpaper";
import TaskBar from "../components/design-systems/TaskBar";
import WindowManagerProvider from "../context/WindowManagerProvider";
import WindowLayer from "../components/desktop/WindowLayer";
import DesktopIcons from "../components/desktop/DesktopIcons";

export default function Home() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	async function handleLogout() {
		await logout();
		navigate("/login");
	}

	if (!user) return null;

	return (
		<Wallpaper>
			<WindowManagerProvider>
				<div className="mx-auto pt-20 flex justify-between gap-3">
					<DesktopIcons />
				</div>
				<WindowLayer />
				<TaskBar handleLogout={handleLogout} timeZone={user.settings.timezone} />
			</WindowManagerProvider>
		</Wallpaper >
	);
}

