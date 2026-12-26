import { useWindows } from "../../context/WindowContext";
import Window from "../design-systems/Window";
import AppContent from "./AppContent";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import { apps } from "./apps.ts"

export default function WindowLayer() {
	const { windows, close, focus, minimize, activeId } = useWindows();
	const { t } = useTranslation();
	const { user } = useAuth();

	return (
		<div className="absolute top-0 left-0 z-0">
			{windows.map(w => (
				<div key={w.id} className={`absolute ${apps[w.app].width}`} hidden={w.minimized} style={{ left: w.x, top: w.y, zIndex: w.z }} onPointerDown={() => focus(w.id)}>
					<Window title={t(apps[w.app].title, { username: user?.username })} onClose={() => close(w.id)} onMinimize={() => minimize(w.id)} active={w.id === activeId} variant={apps[w.app].variant}>
						<div className="overflow-auto max-h-[calc(100dvh-108px)] md:max-h-[70vh]">
							<AppContent app={w.app} userId={w.userId} />
						</div>
					</Window>

				</div>
			))
			}
		</div >
	);
}
