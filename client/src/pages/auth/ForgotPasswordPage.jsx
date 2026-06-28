import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, CheckCircle, ArrowLeft } from "lucide-react";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="p-8 bg-[#0b1220]/75 backdrop-blur-[24px] rounded-[28px] border border-white/[0.08] shadow-[0_0_80px_rgba(37,99,255,0.15)] relative overflow-hidden flex flex-col w-full text-left"
    >
      {/* Background Lighting highlight */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col mb-6">
        <h2 className="text-2xl font-display font-extrabold text-text-primary tracking-tight">
          Reset Password
        </h2>
        <p className="text-text-secondary text-xs mt-1.5 leading-relaxed font-normal">
          Enter your email address and we'll send you a reset link.
        </p>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center text-center p-6 bg-primary/5 rounded-[18px] border border-primary/20 mb-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 bg-success/10 border border-success/20 rounded-full flex items-center justify-center text-success mb-4 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <CheckCircle className="h-6 w-6" />
          </div>
          <span className="text-sm font-semibold text-text-primary">Check your email</span>
          <p className="text-xs text-text-secondary mt-2 leading-relaxed">
            We have sent a password reset link to <br /><b className="text-text-primary">{email}</b>.
          </p>
          <Link
            to="/login"
            className="mt-6 flex items-center gap-2 text-xs text-primary hover:text-primary-hover font-semibold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input */}
          <div>
            <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200"
                placeholder="name@example.com"
              />
            </div>
          </div>

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(37, 99, 255, 0.5)" }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full h-[52px] bg-gradient-to-r from-[#2563FF] to-[#3B82F6] text-white rounded-[14px] font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.2)] mt-2"
          >
            Send Reset Link
          </motion.button>
        </form>
      )}

      {!submitted && (
        <div className="text-center border-t border-white/[0.08] pt-4 mt-6">
          <span className="text-xs text-text-secondary">
            Remembered your password?{" "}
            <Link
              to="/login"
              className="text-primary hover:text-primary-hover font-semibold transition-colors"
            >
              Sign In
            </Link>
          </span>
        </div>
      )}
    </motion.div>
  );
};

export default ForgotPasswordPage;
