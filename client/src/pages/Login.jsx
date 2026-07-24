import { useState } from "react";
import api from "../api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
const res = await api.post("/auth/login", { username, password });
      if (!res.data.otherUser) {
        setError(
          "Server config problem: the other user isn't set up correctly in server/.env (USER1_USERNAME/USER2_USERNAME must be different and both filled in)."
        );
        return;
      }
      localStorage.setItem("chat_token", res.data.token);
      localStorage.setItem("chat_user", JSON.stringify(res.data.user));
      localStorage.setItem("chat_other_user", JSON.stringify(res.data.otherUser));
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e5ded8] px-4">
      <form
        onSubmit={submit}
        className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-8 flex flex-col gap-4"
      >
        <div className="flex flex-col items-center gap-2 mb-2">
          <div className="w-14 h-14 rounded-full bg-[#25d366] flex items-center justify-center text-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.03 2 11c0 2.25.94 4.29 2.5 5.87L4 22l5.35-1.4A10.9 10.9 0 0 0 12 20c5.52 0 10-4.03 10-9s-4.48-9-10-9z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-800">Sign in to Chat</h1>
        </div>

        <input
          className="border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#25d366]"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
        <input
          className="border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#25d366]"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-[#25d366] text-white rounded-lg py-2.5 font-medium hover:bg-[#1fb757] transition disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
