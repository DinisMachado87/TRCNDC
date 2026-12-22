import TitleBar from "../design-systems/TitleBar";

export interface ScrapbookEntry {
	id: number;
	author: string;
	date: string;
	message: string;
}

interface ScrapbookProps {
	entries: ScrapbookEntry[];
}

export default function Scrapbook({ entries }: ScrapbookProps) {
	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<TitleBar variant="notepad">
				<span>Scrapbook</span>
			</TitleBar>
			<ul className="m-1 flex grow flex-col bg-surface p-2 pb-6 text-md">
				{entries.map((entry) => (
					<li key={entry.id}>
						<span className="font-bold text-pink-text">{entry.author}</span>
						<span className="text-text-muted"> - {entry.date}:</span> {entry.message}
					</li>
				))}
			</ul>
		</div>
	);
}