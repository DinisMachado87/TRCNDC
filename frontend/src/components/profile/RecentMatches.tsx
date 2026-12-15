import TitleBar from "../design-systems/TitleBar";

export interface Match {
	id: number;
	game: string;
	opponent: string | null;   // null = played solo
	result: string;            // what to show: "Won 7-5", "Lost", "1420 pts"
	outcome: "won" | "lost" | "solo";
}

interface RecentMatchesProps {
	matches: Match[];
}

const outcomeColor = {
	won: "text-teal-text",
	lost: "text-alert",
	solo: "",
};

export default function RecentMatches({ matches }: RecentMatchesProps) {
	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<TitleBar variant="games">
				<span>Recent Matches</span>
			</TitleBar>
			<dl className="m-1 grid grow grid-cols-[1fr_auto] content-start gap-x-2 gap-y-0.5 p-2 text-sm">
				{matches.map((match) => (
					<div key={match.id} className="contents">
						<dt>
							{match.game} {match.opponent ? `vs ${match.opponent}` : "solo"}
						</dt>
						<dd className={`font-bold ${outcomeColor[match.outcome]}`}>{match.result}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}