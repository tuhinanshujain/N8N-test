import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { registerSchema } from "../../../validation/auth";
import { register, resendVerification } from "../../../services/auth.service";

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [domain, setDomain] = useState("");
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [verificationEmailSent, setVerificationEmailSent] = useState<boolean | null>(null);

  const handleRegister = async (payload: {
    fullName: string;
    email: string;
    password: string;
    agencyName: string;
    domain: string;
  }) => {
    console.debug("handleRegister", payload);
    try {
      const response = await register(payload);
      console.debug("register response", response);
      setVerificationEmailSent(response?.verificationEmailSent ?? null);
      setSignupSuccess(true);
      toast.success("Account created.");
    } catch (err: any) {
      console.error("Signup error", err);
      toast.error(err?.response?.data?.message || "Sign up failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.debug("handleSubmit triggered");

    const parsed = registerSchema.safeParse({
      fullName: name,
      email,
      password,
      agencyName,
      domain,
    });

    if (!parsed.success) {
      const issueMessages = parsed.error.issues.map((issue) => issue.message);
      console.warn("validation failed", issueMessages, parsed.error.format());
      toast.error(issueMessages.join("; ") || "Invalid input");
      return;
    }

    setLoading(true);
    await handleRegister(parsed.data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50 flex items-center justify-center px-4">
      <div className="w-full max-w-lg bg-white border border-slate-200 shadow-xl rounded-2xl p-6 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold text-orange-500 uppercase tracking-wider">Travnet</p>
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="text-sm text-slate-500">Spin up your workspace in minutes</p>
        </div>
        {signupSuccess ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-slate-600">
              {verificationEmailSent === false
                ? "Account created, but verification email could not be sent. Contact support or use resend."
                : "We sent a verification email. Please verify and then login."}
            </p>
            <button
              type="button"
              className="w-full h-11 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
              onClick={async () => {
                setLoading(true);
                try {
                  const result = await resendVerification({ email });
                  if (result?.verificationEmailSent === false) {
                    toast.error("Unable to send verification email.");
                  } else {
                    toast.success("Verification email sent.");
                  }
                } catch (err: any) {
                  toast.error(err?.response?.data?.message || "Unable to resend email");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
            >
              Resend verification email
            </button>
            <button
              type="button"
              className="w-full h-11 rounded-lg bg-[#FF6A1A] text-white font-semibold hover:bg-[#e65e15] transition"
              onClick={() => navigate("/login")}
            >
              Go to login
            </button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Jane Doe"
              />
            </div>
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
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Agency Name</label>
              <input
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Acme Travels"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Domain</label>
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="acme.travnet"
              />
            </div>
          </div>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full h-11 rounded-lg bg-[#FF6A1A] text-white font-semibold hover:bg-[#e65e15] transition disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        )}
        <div className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="text-orange-600 font-semibold hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
