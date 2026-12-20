import { useState } from 'react';
import Button from './Button';
import Sun from './icons/theme-sun.svg?react';
import Moon from './icons/theme-moon.svg?react'

export default function ThemeToggle() {
	const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? 'light');

	function toggle() {
		const next = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = next;
		localStorage.setItem('theme', next);
		setTheme(next);
	}

	return (
		<Button
			type="button"
			onClick={toggle}
			size="icon"
			title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
			aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
		>
			{theme === "dark" ? <Sun className="size-6 md:size-4" /> : <Moon className="size-6 md:size-4" />}
		</Button>
	);
}
