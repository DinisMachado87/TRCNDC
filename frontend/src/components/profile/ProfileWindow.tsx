import { useTranslation } from "react-i18next";
import Window from "../design-systems/Window";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProfileWindow() {
	const { t } = useTranslation();
	const { user } = useAuth();
	const navigate = useNavigate();

	return (
		<Window
			variant="default"
			title={t("profile.title", { username: user?.username })}
			onHelp={() => console.log("help")}
			onMinimize={() => console.log("minimize")}
			onMaximize={() => console.log("maximize")}
			onClose={() => navigate("/")}
		>
			<p className="p-3">{t("profile.placeholder")}</p>
		</Window>
	);
}
