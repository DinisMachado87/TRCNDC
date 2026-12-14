import Wallpaper from "../components/design-systems/Wallpaper";
import ProfileWindow from "../components/profile/ProfileWindow";

export default function Profile() {
	return (
		<Wallpaper>
			<div className="mx-auto mt-20 max-w-sm">
				<ProfileWindow />
			</div>
		</Wallpaper>
	);
}
