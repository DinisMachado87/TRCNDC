import DesktopIcon from "../design-systems/DesktopIcon";
import { useWindows } from "../../context/WindowContext";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";

export default function DesktopIcons() {
	const { open } = useWindows();
	const { user } = useAuth();
	const { t } = useTranslation();

	if (!user) return null;

	return (
		<div className="flex flex-col flex-wrap content-start h-[calc(100dvh-156px)] px-5">
			<DesktopIcon icon="profile" label={t("home.profile")} onClick={() => open({ app: "profile", userId: user.id })} />
			<DesktopIcon icon="chat" label={t("home.chat")} onClick={() => open({ app: "contacts" })} />
			<DesktopIcon icon="arcade" label={t("home.arcade")} onClick={() => open({ app: "arcade" })} />
			<DesktopIcon icon="terms" label={t("home.terms")} onClick={() => open({ app: "terms" })} />
		</div>
	);
}
