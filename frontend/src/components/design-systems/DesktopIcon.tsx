import Profile from "./icons/profile.svg?react";
import Chat from "./icons/chat.svg?react";
import Arcade from "./icons/arcade.svg?react";
import Terms from "./icons/text-file.svg?react";


const icons = { profile: Profile, chat: Chat, arcade: Arcade, terms: Terms }

interface DesktopIconProps {
	icon: keyof typeof icons
	label: string
	onClick: () => void
}
export default function DesktopIcon({ icon, label, onClick }: DesktopIconProps) {

	const Icon = icons[icon]
	return (
		<button
			type="button"
			onClick={onClick}
			className="m-2 flex w-24 flex-col justify-center items-center gap-1 text-center focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-text focus-visible:-outline-offset-4"
		>
			<Icon className="size-20 shrink-0" aria-hidden="true" />
			<span className="text-sm leading-tight text-white [text-shadow:1px_1px_0_#000]">
				{label}
			</span>
		</button>
	);
}
