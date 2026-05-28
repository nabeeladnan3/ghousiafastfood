import React, { useState } from "react";
import { X, Unlock, User, Mail, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: any) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    const payload = isLoginView
      ? { email, password }
      : { name, email, phone, password };

    const url = isLoginView ? "/api/auth/login" : "/api/auth/signup";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      let data: any = {};
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const textValue = await response.text();
        data = { error: textValue.slice(0, 150) || `Server responded with status ${response.status}: ${response.statusText}` };
      }

      setIsLoading(false);

      if (!response.ok) {
        setErrorMsg(data.error || `Server returned error status ${response.status}`);
        return;
      }

      // Success
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      console.error("Ghausia Auth Request Exception:", err);
      setIsLoading(false);
      setErrorMsg(`Connection failure to Ghausia Server (${err?.message || "Internal Exception"}). Please retry!`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      {/* Container Card */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        className="bg-[#121316] border border-zinc-800 max-w-md w-full rounded-2xl p-6 sm:p-8 relative shadow-crimson-heavy"
      >
        {/* Dismiss Button */}
        <button
          id="auth-modal-close-btn"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white hover:bg-brand-red hover:border-brand-red bg-zinc-900 border border-zinc-800 p-2 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center shadow"
          title="Close Sign In Portal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal headers */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-brand-red/10 text-brand-red rounded-full flex items-center justify-center mx-auto mb-3">
            {isLoginView ? <Unlock className="w-6 h-6 animate-pulse" /> : <User className="w-6 h-6" />}
          </div>
          <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
            {isLoginView ? "Sign In Portal" : "Register Account"}
          </h3>
          <p className="text-gray-400 text-xs mt-1">
            {isLoginView ? "Login to view histories and dashboards" : "Join Ghausia Fast Food club"}
          </p>
        </div>

        {/* Dynamic Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Display Name - register only */}
          {!isLoginView && (
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Your Full Name</label>
              <input
                type="text"
                required
                placeholder="Nabeel Adnan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. muhammadnabeeladnan@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
            />
          </div>

          {/* Phone - register only */}
          {!isLoginView && (
            <div>
              <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Phone Number</label>
              <input
                type="tel"
                required
                placeholder="03432969639"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-950 text-white placeholder-gray-650 rounded-lg px-4 py-2 text-xs border border-zinc-800 focus:outline-none focus:border-brand-red font-medium"
            />
          </div>

          {/* Alert messages */}
          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-brand-red text-xs leading-relaxed flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Submit Action and Cancel Bottom buttons */}
          <div className="flex gap-3 mt-2">
            <button
              id="auth-modal-cancel-btn"
              type="button"
              onClick={onClose}
              className="flex-1 bg-zinc-900 hover:bg-zinc-805 text-gray-400 hover:text-white border border-zinc-800 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer text-center"
            >
              Cancel
            </button>
            <button
              id="auth-modal-submit-btn"
              type="submit"
              disabled={isLoading}
              className="flex-[2] bg-brand-red hover:bg-brand-red-hover text-white py-2.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50 inline-flex items-center justify-center shadow cursor-pointer text-center"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isLoginView ? (
                "Login to Account"
              ) : (
                "Sign Up Account"
              )}
            </button>
          </div>
        </form>

        {/* Toggle View */}
        <div className="mt-6 border-t border-zinc-900 pt-4 flex flex-col gap-3">
          <p className="text-center text-xs text-gray-500 font-light">
            {isLoginView ? "Don't have an account yet?" : "Already registered?"}{" "}
            <button
              onClick={() => {
                setIsLoginView(!isLoginView);
                setErrorMsg("");
              }}
              className="text-brand-red font-bold hover:underline cursor-pointer"
            >
              {isLoginView ? "Register Here" : "Login Here"}
            </button>
          </p>
        </div>

      </motion.div>
    </div>
  );
}
