import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Window from "../design-systems/Window";
import ProfileCard from "./ProfileCard";
import type { User } from "../../api/types";
import ActionButtons from "./ActionButtons";
import VisitorCounter from "./VisitorCounter";
import AboutMe from "./AboutMe";
import MyTopBuddies from "./MyTopBuddies";
import type { Buddy } from "./MyTopBuddies";
import ArcadeRecords from "./ArcadeRecords";
import type { ArcadeRecord } from "./ArcadeRecords";
import RecentMatches from "./RecentMatches";
import type { Match } from "./RecentMatches";
import Scrapbook from "./Scrapbook";
import type { ScrapbookEntry } from "./Scrapbook";

// placeholder until friends can leave messages
const scrapbookEntries: ScrapbookEntry[] = [
	{ id: 1, author: "~*luna_xo*~", date: "Nov 1", message: "rematch tonight?? i have snacks and a new strategy" },
	{ id: 2, author: "pixel.pal", date: "Oct 30", message: "love your new wallpaper, so pink" },
	{ id: 3, author: "xX_devbuddy_Xx", date: "Oct 28", message: "found a bug in my own bot, send help" },
];

// placeholder until the backend stores match history
const recentMatches: Match[] = [
	{ id: 1, game: "Pong", opponent: "luna_xo", result: "Won 7-5", outcome: "won" },
	{ id: 2, game: "Battleship", opponent: "pixel.pal", result: "Lost", outcome: "lost" },
	{ id: 3, game: "Tic-Tac-Toe", opponent: "Oracle2K", result: "Won", outcome: "won" },
	{ id: 4, game: "Minesweeper", opponent: "luna_xo", result: "Won", outcome: "won" },
	{ id: 5, game: "Snake", opponent: null, result: "1420 pts", outcome: "solo" },
];

// placeholder until the backend stores game results
const arcadeRecords: ArcadeRecord[] = [
	{ game: "Tic-Tac-Toe", value: "12 wins" },
	{ game: "Minesweeper best", value: "02:41" },
	{ game: "Battleship", value: "7 wins" },
	{ game: "Snake high score", value: "1420" },
	{ game: "Pong", value: "5 wins" },
];

// placeholder until the friends feature exists
const topBuddies: Buddy[] = [
	{ id: 1, username: "luna_xo" },
	{ id: 2, username: "pixel.pal" },
	{ id: 3, username: "xX_devbuddy_Xx" },
	{ id: 4, username: "Oracle2K" },
	{ id: 5, username: "glitter_byte" },
	{ id: 6, username: "neon.moth" },
	{ id: 7, username: "dialup_dan" },
	{ id: 8, username: "sk8r_kat" },
];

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
			onMinimize={() => console.log("minimize")}
			onMaximize={() => console.log("maximize")}
			onClose={() => navigate("/")}
		>
			{/* placeholder heights (h-*) go once real content is in, so each box grows with it */}
			<div className="flex flex-col gap-2 bg-[#3b0f7a] p-2 md:flex-row">
				{/* left column*/}
				<div className="flex flex-col gap-2 md:w-84 md:shrink-0 md:*:grow">
					<ProfileCard displayName={user.profile.display_name} username={user.username} />
					<ActionButtons />
					{/* extras, for later */}
					<div className={`h-16 ${box}`}>Now playing</div>
					<VisitorCounter count={342} />
				</div>

				{/* right column:*/}
				<div className="flex flex-1 flex-col gap-2 md:*:grow">
					<AboutMe text="hi! i build things at night and break them in the morning. looking for pen pals, bug hunters and anyone who still remembers the sound of dial-up. leave me a note in the scrapbook :)" />
					<MyTopBuddies buddies={topBuddies} />
					<div className="flex flex-col gap-2 md:flex-row">
						<div className="flex flex-col md:flex-1 *:grow"><ArcadeRecords records={arcadeRecords} /></div>
						<div className="flex flex-col md:flex-1 *:grow"><RecentMatches matches={recentMatches} /></div>
					</div>
					<Scrapbook entries={scrapbookEntries} />
				</div>
			</div>
		</Window>
	);
}
