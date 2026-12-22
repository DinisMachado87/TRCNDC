import Button from "../design-systems/Button";

export default function ActionButtons() {
	return (
		<div className="grid grid-cols-2 gap-1 bg-surface p-2 [box-shadow:var(--bevel-raised)]">
			<Button variant="primary" className="whitespace-nowrap">Add friend</Button>
			<Button className="whitespace-nowrap">Message</Button>
			<Button className="whitespace-nowrap">Challenge</Button>
			<Button className="whitespace-nowrap">Block</Button>
		</div>
	);
}