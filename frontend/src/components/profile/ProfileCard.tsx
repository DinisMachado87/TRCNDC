interface ProfileCardProps {
	displayName: string;
	username: string;
}

export default function ProfileCard({ displayName, username }: ProfileCardProps) {
	return (
		<div className="h-40 bg-surface-well p-2 [box-shadow:var(--bevel-sunken)]">
			<p>{displayName || username}</p>
		</div>
	);
}
