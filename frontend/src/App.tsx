import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";

export default function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Routes>
					<Route
						path="/login"
						element={<Login />} />
					<Route
						path="/register"
						element={<Register />} />
					<Route
						path="/"
						element={<Home />} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	);
}
