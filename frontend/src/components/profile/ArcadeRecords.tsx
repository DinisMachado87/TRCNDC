import TitleBar from "../design-systems/TitleBar";

export interface ArcadeRecord {
	game: string;
	value: string;
}

interface ArcadeRecordsProps {
	records: ArcadeRecord[];
}

export default function ArcadeRecords({ records }: ArcadeRecordsProps) {
	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<TitleBar variant="games">
				<span>Arcade Records</span>
			</TitleBar>
			<dl className="m-1 grid grow grid-cols-[1fr_auto] content-start gap-x-2 gap-y-0.5 p-2 text-sm">
				{records.map((record) => (
					<div key={record.game} className="contents">
						<dt>{record.game}</dt>
						<dd className="font-bold">{record.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}