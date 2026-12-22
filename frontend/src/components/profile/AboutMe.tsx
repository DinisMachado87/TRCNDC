import TitleBar from "../design-systems/TitleBar";

interface AboutMeProps {
	text: string;
}

export default function AboutMe({ text }: AboutMeProps) {
	return (
		<div className="flex flex-col bg-surface p-0.75 [box-shadow:var(--bevel-window)]">
			<TitleBar variant="notepad">
				<span>About me</span>
			</TitleBar>
			<p className="m-1 grow bg-surface-surface p-2 text-md">
				{text}
			</p>
		</div>
	);
}