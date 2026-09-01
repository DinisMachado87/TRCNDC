import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Home() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	async function handleLogout() {
		await logout();
		navigate("/login");
	}

	if (!user) {
		return (
			<div className="mx-auto mt-20 flex max-w-sm flex-col gap-3">
				<h1 className="text-xl">Not signed in</h1>
				<Link to="/login" className="text-blue-600">Log in</Link>
			</div>
		);
	}

	return (
		<div className="mx-auto mt-20 flex max-w-sm flex-col gap-3">
			<h1 className="text-xl">Signed in as {user.username}</h1>
			<p className="text-sm text-gray-600">
				{user.email} · {user.settings.timezone}
			</p>
			<button onClick={handleLogout} className="rounded bg-blue-600 p-2 text-white">
				Log out
			</button>
		</div>
	);
}

