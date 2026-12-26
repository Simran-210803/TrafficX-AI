import { useState } from "react";
import { Camera, Lock, User, Eye, EyeOff } from "lucide-react";
import { login, startDemoSandbox } from "../api/client";
import { setSession } from "../auth";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const { token, user } = await login(username, password);
      setSession(token, user);
      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Cannot reach the server. Is the backend running?"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center">

          <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-signal-cyan/10 ring-1 ring-signal-cyan/30">

            <Camera
              size={30}
              className="text-signal-cyan"
            />

          </div>

          <h1 className="text-2xl font-bold text-slate-100">
            TrafficX AI
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Intelligent traffic monitoring & violation management
          </p>

        </div>


        {/* Login Card */}
        <div className="rounded-2xl border border-white/5 bg-ink-900/80 p-6 shadow-2xl">

          <div className="mb-6">

            <h2 className="text-lg font-semibold text-slate-100">
              Secure Login
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Private access for registered administrators and officers.
            </p>

          </div>


          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Username */}
            <div>

              <label className="mb-2 block text-xs font-medium text-slate-300">
                Username
              </label>

              <div className="relative">

                <User
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  placeholder="Enter username"
                  className="w-full rounded-lg border border-white/5 bg-ink-800/70 py-3 pl-10 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-signal-cyan/40 focus:ring-1 focus:ring-signal-cyan/20"
                  required
                />

              </div>

            </div>


            {/* Password */}
            <div>

              <label className="mb-2 block text-xs font-medium text-slate-300">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-white/5 bg-ink-800/70 py-3 pl-10 pr-10 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-signal-cyan/40 focus:ring-1 focus:ring-signal-cyan/20"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>

              </div>

            </div>


            {/* Error */}
            {error && (
              <div className="rounded-lg border border-signal-red/20 bg-signal-red/10 px-3 py-2 text-xs text-signal-red">
                {error}
              </div>
            )}


            {/* Login */}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-signal-cyan py-3 text-sm font-semibold text-ink-950 transition hover:brightness-110"
            >
              {busy ? "Signing in…" : "Sign In"}
            </button>

          </form>


          <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-white/10" />OR<span className="h-px flex-1 bg-white/10" /></div>
          <button type="button" disabled={busy} onClick={() => {
            startDemoSandbox();
            setSession(null, { name: "Portfolio Visitor", username: "demo", role: "demo" });
            onLogin();
          }} className="w-full rounded-lg border border-signal-cyan/40 bg-signal-cyan/10 px-4 py-3 text-sm font-semibold text-signal-cyan hover:bg-signal-cyan/20">
            Explore Live Demo →
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">No account needed. Explore sample data and local AI detection in an isolated browser sandbox. No real records are changed.</p>

        </div>

      </div>

    </div>
  );
}