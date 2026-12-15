import Wallpaper from "../components/design-systems/Wallpaper";
import ProfileWindow from "../components/profile/ProfileWindow";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
	const { user } = useAuth();
	if (!user) return null;

	return (
		<Wallpaper>
			<div className="mx-auto mt-20 max-w-3xl px-2">
				<ProfileWindow user={user} />
			</div>
		</Wallpaper>
	);
}
