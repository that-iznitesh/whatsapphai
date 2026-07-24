import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Chat from "./pages/Chat";

export default function App() {
  const [session, setSession] = useState(null);
  const [checked, setChecked] = useState(false);

  // Restore session on load, so refreshing / re-opening keeps the user logged in
  // and the chat history visible (per requirement).
  useEffect(() => {
    const token = localStorage.getItem("chat_token");
    const user = localStorage.getItem("chat_user");
    const otherUser = localStorage.getItem("chat_other_user");
if (token && user && otherUser && otherUser !== "null" && user !== "null") {
      setSession({ token, user: JSON.parse(user), otherUser: JSON.parse(otherUser) });
    } else {
      localStorage.removeItem("chat_token");
      localStorage.removeItem("chat_user");
      localStorage.removeItem("chat_other_user");
    }
    setChecked(true);
  }, []);

  const handleLogin = (data) => {
    setSession({ token: data.token, user: data.user, otherUser: data.otherUser });
  };

  const handleLogout = () => setSession(null);

  if (!checked) return null;

  if (!session) return <Login onLogin={handleLogin} />;

  return (
    <Chat
      user={session.user}
      otherUser={session.otherUser}
      token={session.token}
      onLogout={handleLogout}
    />
  );
}
