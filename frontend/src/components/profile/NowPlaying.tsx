import Button from "../design-systems/Button";

export default function NowPlaying() {
	const track = "2000s mix - track 04";
	const progress = 40; // percent

	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<div className="m-1 flex flex-col gap-2 p-1">
				<span className="text-lg font-bold">Now Playing</span>
				<div className="bg-night px-2 py-1">
					<p className="truncate font-mono text-lg text-teal">{track}</p>
				</div>
				<div
					className="h-3 bg-white [box-shadow:var(--bevel-sunken)]"
					role="progressbar" aria-label="Track progress"
					aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
				>
					<div className="h-full bg-pink" style={{ width: `${progress}%` }} />
				</div>
				<div className="flex justify-start gap-1">
					<Button className="min-w-0! w-10 px-2" aria-label="Previous">|&lt;</Button>
					<Button className="min-w-0! w-10 px-2" aria-label="Pause">||</Button>
					<Button className="min-w-0! w-10 px-2" aria-label="Next">&gt;|</Button>
				</div>
			</div>
		</div>
	);
}