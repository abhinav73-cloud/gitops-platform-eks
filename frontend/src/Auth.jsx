import { useState } from "react";
import { Zap, LoaderCircle } from "lucide-react";
import { loginUser, registerUser } from "./api";
import "./Auth.css";

function Auth({ onAuthenticated }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await registerUser({ username, email, password });
      }

      const data = await loginUser({ email, password });
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Zap size={22} fill="currentColor" />
          </div>
          <span>taskflow<span className="auth-brand-dot">.</span></span>
        </div>

        <div className="auth-heading">
          <div className="auth-eyebrow">YOUR WORKSPACE AWAITS</div>
          <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p>
            {isRegister
              ? "Create an account to start managing your work."
              : "Sign in to continue to your TaskFlow workspace."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Username
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                minLength={3}
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={8}
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? (
              <>
                <LoaderCircle size={17} className="auth-spinner" />
                Please wait...
              </>
            ) : (
              isRegister ? "Create account" : "Sign in"
            )}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </div>

        <div className="auth-footer">
          TaskFlow · Built for focused work
        </div>
      </section>
    </main>
  );
}

export default Auth;
