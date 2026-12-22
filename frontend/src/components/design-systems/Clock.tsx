import { useState, useEffect } from "react"
import { useTranslation } from 'react-i18next';

export default function Clock({ timeZone }: { timeZone?: string }) {

	const [time, setTime] = useState(() => new Date());
	const { i18n } = useTranslation()
	useEffect(() => {
		const id = setInterval(() => setTime(new Date()), 1000);
		return () => clearInterval(id); // stop the timer when the component unmounts
	}, []);

	const label = time.toLocaleTimeString(i18n.resolvedLanguage, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone,
	});
	return (
		<time className="px-1" dateTime={time.toISOString()}>{label}</time>
	);
}
