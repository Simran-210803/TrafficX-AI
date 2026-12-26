import { useEffect, useState } from "react";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import { socket } from "./api/socket";
import { clearSession, setUnauthorizedHandler, isDemo } from "./auth";

export default function App() {
  /*
    The JWT is kept in memory only (see auth.js), so refreshing the page,
    stopping Vite or closing the tab shows the login screen again.
  */
  const [authenticated, setAuthenticated] = useState(false);

  function handleLogin() {
    if (!isDemo()) socket.connect(); // Demo never connects to the private server
    setAuthenticated(true);
  }

  function handleLogout() {
    socket.disconnect();
    clearSession();
    // Full reload prevents pending async detection from crossing session boundaries.
    window.location.reload();
  }

  // Expired/invalid token on any request -> back to login.
  useEffect(() => {
    setUnauthorizedHandler(handleLogout);
  }, []);

  if (!authenticated) return <Login onLogin={handleLogin} />;

  return <Dashboard onLogout={handleLogout} />;
}
