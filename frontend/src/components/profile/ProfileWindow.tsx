import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Window from "../design-systems/Window";
import ProfileCard from "./ProfileCard";
import type { User } from "../../api/types";

// a sunken box, shared by every placeholder section
const box = "bg-surface-well p-2 [box-shadow:var(--bevel-sunken)]";

interface ProfileWindowProps {
	user: User;
}

export default function ProfileWindow({ user }: ProfileWindowProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<Window
			variant="default"
			title={t("profile.title", { username: user.username })}
			onHelp={() => console.log("help")}
			onMinimize={() => console.log("minimize")}
			onMaximize={() => console.log("maximize")}
			onClose={() => navigate("/")}
		>
			{/* placeholder heights (h-*) go once real content is in, so each box grows with it */}
			<div className="flex flex-col gap-2 p-2 md:flex-row">
				{/* left column: who the user is */}
				<div className="flex flex-col gap-2 md:w-56 md:shrink-0">
					<ProfileCard displayName={user.profile.display_name} username={user.username} />
					<div className={`h-16 ${box}`}>Action buttons</div>
					{/* extras, for later */}
					<div className={`h-16 ${box}`}>Now playing</div>
					<div className={`h-12 ${box}`}>Visitor counter</div>
				</div>

				{/* right column: takes the rest of the width */}
				<div className="flex flex-1 flex-col gap-2">
					<div className={`h-24 ${box}`}>About me</div>
					<div className={`h-32 ${box}`}>Top 8 buddies</div>
					{/* stacked on a phone, side by side (half each) from md: */}
					<div className="flex flex-col gap-2 md:flex-row">
						<div className={`h-32 md:flex-1 ${box}`}>Arcade record</div>
						<div className={`h-32 md:flex-1 ${box}`}>Recent matches</div>
					</div>
					<div className={`h-40 ${box}`}>Scrapbook</div>
				</div>
			</div>
		</Window>
	);
}
