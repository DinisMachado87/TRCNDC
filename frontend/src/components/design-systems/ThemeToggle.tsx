import { useState } from 'react';
import Button from './Button';

export default function ThemeToggle() {
	const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? 'light');

	function toggle() {
		const next = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = next;
		setTheme(next);
	}

	return (
		<Button
			type="button"
			onClick={toggle}
			aria-pressed={theme === 'dark'}
			className="bg-surface text-text px-3 py-1 text-sm shadow-(--bevel-raised) active:shadow-(--bevel-sunken)"
		>
			x
		</Button>
	);
}
