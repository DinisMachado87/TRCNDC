interface ProfileCardProps {
	displayName: string;
	username: string;
}

export default function ProfileCard({ displayName, username }: ProfileCardProps) {
	return (
		<div className="flex flex-col items-center justify-center gap-2 bg-surface p-3 text-center [box-shadow:var(--bevel-raised)]">
			<div className="aspect-square w-32 bg-linear-to-br from-yellow via-pink to-indigo [box-shadow:var(--bevel-sunken)]" />
			<h2 className="font-bold">{displayName || username}</h2>
			<p className="flex items-center gap-1 text-teal-text">
				<span className="size-2 border border-text bg-teal" /> Online now
			</p>
			<p className="text-sm italic">~*~ offline in my heart, online in the matrix ~*~</p>
			<hr className="w-full border-text-muted" />
			<dl className="grid grid-cols-[auto_1fr] gap-x-2 self-start text-left text-lg">
				<dt className="font-bold">Mood</dt>        <dd>nostalgic</dd>
				<dt className="font-bold">Location</dt>    <dd>Berlin</dd>
				<dt className="font-bold">Member since</dt><dd>Oct 2026</dd>
				<dt className="font-bold">Last login</dt>  <dd>today</dd>
			</dl>
		</div>
	);
}
