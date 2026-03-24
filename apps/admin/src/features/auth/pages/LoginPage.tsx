import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useLocation } from "react-router-dom";
import { forgotPasswordSchema, loginSchema } from "../../../validation/auth";
import { fetchAdminBootstrap, forgotPassword, login } from "../../../services/auth.service";
import { setTokens } from "../../../lib/auth";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("reset") === "1") {
      toast.success("Password updated. Please login with your new password.");
    }
  }, [location.search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid input");
      return;
    }

    setLoading(true);
    try {
      const data = await login(parsed.data);
      setTokens(data.accessToken, data.refreshToken);
      const profile = await fetchAdminBootstrap();
      
      // Store agencyId for API requests
      localStorage.setItem('travnet_agency_id', profile.agency.id);
      
      if (profile.needsOnboarding) {
        navigate("/onboarding");
      } else {
        navigate("/admin/dashboard");
      }
      toast.success("Logged in successfully");
    } catch (err: any) {
      const code = err?.response?.data?.error?.code;
      if (code === "EMAIL_NOT_VERIFIED") {
        toast.error("Please verify your email before logging in.");
      } else if (code === "OTP_REQUIRED") {
        setShowOtp(true);
        setOtp("");
        setOtpError("");
      } else if (code === "INVALID_OTP") {
        setShowOtp(true);
        setOtpError("Invalid OTP. Try again.");
      } else if (code === "INVALID_CREDENTIALS") {
        toast.error("Invalid email or password.");
      } else {
        toast.error(err?.response?.data?.error?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async () => {
    const parsed = loginSchema.safeParse({ email, password, totp: otp });
    if (!parsed.success) {
      setOtpError(parsed.error.issues[0]?.message || "Enter a valid OTP");
      return;
    }
    setLoading(true);
    try {
      const data = await login(parsed.data);
      setTokens(data.accessToken, data.refreshToken);
      const profile = await fetchAdminBootstrap();
  
      
      // Store agencyId for API requests
      localStorage.setItem('travnet_agency_id', profile.agency.id);
      
      if (profile.needsOnboarding) {
        navigate("/onboarding");
      } else {
        navigate("/admin/dashboard");
      }
      setShowOtp(false);
      toast.success("Logged in successfully");
    } catch (err: any) {
      const code = err?.response?.data?.error?.code;
      if (code === "INVALID_OTP") {
        setOtpError("Invalid OTP. Try again.");
      } else if (code === "OTP_REQUIRED") {
        setOtpError("OTP required.");
      } else if (code === "EMAIL_NOT_VERIFIED") {
        setShowOtp(false);
        toast.error("Please verify your email before logging in.");
      } else if (code === "INVALID_CREDENTIALS") {
        setShowOtp(false);
        toast.error("Invalid email or password.");
      } else {
        setShowOtp(false);
        toast.error(err?.response?.data?.error?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const parsed = forgotPasswordSchema.safeParse({ email: forgotEmail || email });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Enter a valid email");
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(parsed.data);
      toast.success("Reset link sent, kindly check your e-mail.");
      setShowForgotPassword(false);
    } catch {
      toast.success("Reset link sent, kindly check your e-mail.");
      setShowForgotPassword(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-slate-200 shadow-xl rounded-2xl p-6 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold text-orange-500 uppercase tracking-wider">Travnet</p>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="text-sm text-slate-500">Sign in to continue to your workspace</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="you@company.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="********"
            />
            <button
              type="button"
              className="text-xs text-orange-600 font-semibold hover:underline"
              onClick={() => {
                setForgotEmail(email);
                setShowForgotPassword(true);
              }}
            >
              Forgot password?
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-[#FF6A1A] text-white font-semibold hover:bg-[#e65e15] transition disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="text-center text-sm text-slate-600">
          New here?{" "}
          <Link to="/signup" className="text-orange-600 font-semibold hover:underline">
            Create an account
          </Link>
        </div>
      </div>
      {showOtp && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Enter OTP</h2>
            <p className="text-sm text-gray-500">Enter the 6-digit code from your authenticator app.</p>
            <input
              className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            {otpError && <p className="text-sm text-red-600">{otpError}</p>}
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700"
                onClick={() => setShowOtp(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-orange-600 text-white"
                onClick={handleOtpSubmit}
                disabled={loading}
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Reset your password</h2>
            <p className="text-sm text-gray-500">Enter the email linked to your account.</p>
            <input
              className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="you@company.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700"
                onClick={() => setShowForgotPassword(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-orange-600 text-white"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Send Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
