import TitleBar from "../design-systems/TitleBar";

export interface Buddy {
	id: number;
	username: string;
}

// one gradient per buddy slot, same style as the profile card avatar
const gradients = [
	"from-yellow via-pink to-indigo",
	"from-teal via-[#3b4bd8] to-purple",
	"from-pink-soft via-pink to-alert",
	"from-yellow via-teal to-[#3b4bd8]",
	"from-purple via-pink to-yellow",
	"from-alert via-yellow to-teal",
	"from-indigo via-purple to-pink-soft",
	"from-teal via-pink-soft to-yellow",
];

interface MyTopBuddiesProps {
	buddies: Buddy[];
}

export default function MyTopBuddies({ buddies }: MyTopBuddiesProps) {
	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<TitleBar variant="friends">
				<span>My Top 8 Buddies</span>
			</TitleBar>
			<ul className="m-1 grid grow grid-cols-4 content-start gap-4 p-4 text-md">
				{buddies.map((buddy, i) => (
					<li key={buddy.id} className="flex min-w-0 flex-col items-center gap-1">
						{/* avatar placeholder, a different gradient per slot */}
						<div className={`aspect-square w-16 bg-linear-to-br ${gradients[i % gradients.length]} [box-shadow:var(--bevel-sunken)]`} />
						<span className="w-full truncate text-center font-semibold" title={buddy.username}>
							{buddy.username}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}