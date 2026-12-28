import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { API_BASE_URL } from "../constants/recruitment";

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();

function GoogleLogo() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.14 7.19 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.3H1.03C.37 7.62 0 9.11 0 11.73s.37 4.11 1.03 5.43l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.04 2.86 1.03 7.03l4 3.14c.98-2.94 3.73-5.42 6.97-5.42Z"
      />
    </svg>
  );
}

function GoogleLoginButton({ disabled, loading, onSuccessToken, onError }) {
  const triggerGoogleLogin = useGoogleLogin({
    scope: "openid email profile",
    prompt: "select_account",
    onSuccess: (tokenResponse) => {
      if (tokenResponse?.access_token) {
        onSuccessToken(tokenResponse.access_token);
      } else {
        onError("Google authentication did not return a valid token.");
      }
    },
    onError: () => {
      onError("Google sign-in was cancelled or failed. Please try again.");
    },
  });

  return (
    <button
      type="button"
      className="google-login-button"
      onClick={() => triggerGoogleLogin()}
      disabled={disabled}
    >
      <GoogleLogo />
      <span>{loading ? "Signing in..." : "Sign in with Google"}</span>
    </button>
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const completeLogin = (data) => {
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("adminDetails", JSON.stringify(data.admin));
    navigate("/admin/dashboard", { replace: true });
  };

  const handleGoogleAccessToken = async (accessToken) => {
    setError("");

    try {
      setLoading(true);

      const response = await axios.post(`${API_BASE_URL}/api/auth/google`, {
        accessToken,
      });

      if (response.data.success) {
        completeLogin(response.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in with Google. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <img
          src="/cb-kare-logo.png"
          alt="Coding Blocks KARE"
          className="admin-login-logo"
        />
        <h1>Admin Login</h1>

        <p className="admin-login-subtitle">
          Sign in with your authorised CB-KARE Google account to manage
          recruitment.
        </p>

        {GOOGLE_CLIENT_ID ? (
          <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <GoogleLoginButton
              disabled={loading}
              loading={loading}
              onSuccessToken={handleGoogleAccessToken}
              onError={setError}
            />
          </GoogleOAuthProvider>
        ) : (
          <button
            type="button"
            className="google-login-button"
            onClick={() =>
              setError(
                "Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID in frontend/.env."
              )
            }
          >
            <GoogleLogo />
            <span>Sign in with Google</span>
          </button>
        )}

        {error && (
          <p className="admin-login-error" role="alert">
            {error}
          </p>
        )}

        <Link to="/" className="admin-back-home">
          <ArrowLeft size={15} strokeWidth={2} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
