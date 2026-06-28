import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { registerUser, clearAuthError } from "../../redux/slices/authSlice";
import { Key, Mail, User, Shield, Building, AlertCircle, Loader2, Eye, EyeOff, Check, X } from "lucide-react";

const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [role, setRole] = useState("Developer");
  const [agreed, setAgreed] = useState(false);
  const [clientError, setClientError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error, isAuthenticated, showBootloader } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && !showBootloader) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, showBootloader, navigate]);

  // Strength check helper
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: "", color: "bg-white/10", hasMinLength: false, hasUppercase: false, hasNumberOrSpecial: false };
    let score = 0;
    const hasMinLength = pass.length >= 6;
    const hasUppercase = /[A-Z]/.test(pass);
    const hasNumberOrSpecial = /[0-9!@#$%^&*(),.?":{}|<>]/.test(pass);

    if (hasMinLength) score += 1;
    if (hasUppercase) score += 1;
    if (hasNumberOrSpecial) score += 1;

    let text = "Weak";
    let color = "bg-red-500";
    if (score === 2) {
      text = "Medium";
      color = "bg-amber-500";
    } else if (score === 3) {
      text = "Strong";
      color = "bg-emerald-500";
    }

    return { score, text, color, hasMinLength, hasUppercase, hasNumberOrSpecial };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = (e) => {
    e.preventDefault();
    setClientError("");

    if (password !== confirmPassword) {
      setClientError("Passwords do not match");
      return;
    }

    if (strength.score < 2) {
      setClientError("Password must meet at least two requirements");
      return;
    }

    if (!agreed) {
      setClientError("You must agree to the Terms & Conditions");
      return;
    }

    dispatch(registerUser({ name, email, password, role }));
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
          Create Your Account
        </h2>
        <p className="text-text-secondary text-xs mt-1.5 font-normal">
          Start managing incidents and operations in one place.
        </p>
      </div>

      {/* Error Banners */}
      {(error || clientError) && (
        <div className="mb-4 p-3 bg-danger/10 border border-danger/20 rounded-xl flex items-start gap-2.5 text-danger text-xs animate-in fade-in duration-200">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span className="font-medium">{clientError || error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
            Full Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
              <User className="h-4 w-4" />
            </span>
            <input
              type="text"
              required
              disabled={loading}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
              placeholder="John Doe"
            />
          </div>
        </div>

        {/* Email */}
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
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
              placeholder="name@example.com"
            />
          </div>
        </div>

        {/* Organization & Role (Row) */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
              Organization
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
                <Building className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                disabled={loading}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
                placeholder="SentinelOps"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
              Role
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
                <Shield className="h-4 w-4" />
              </span>
              <select
                disabled={loading}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="block w-full h-[52px] pl-10 pr-8 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 cursor-pointer appearance-none bg-no-repeat bg-[right_12px_center]"
                style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2394a3b8' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundSize: '1rem' }}
              >
                <option value="Developer" className="bg-[#0b1220] text-text-primary">Developer</option>
                <option value="Admin" className="bg-[#0b1220] text-text-primary">Admin</option>
                <option value="Manager" className="bg-[#0b1220] text-text-primary">Manager</option>
                <option value="OnCallEngineer" className="bg-[#0b1220] text-text-primary">On-Call Engineer</option>
                <option value="Viewer" className="bg-[#0b1220] text-text-primary">Viewer</option>
              </select>
            </div>
          </div>
        </div>

        {/* Password & Confirm Password (Row) */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
                <Key className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full h-[52px] pl-10 pr-10 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary/40 hover:text-text-primary transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
              Confirm Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
                <Key className="h-4 w-4" />
              </span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                disabled={loading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full h-[52px] pl-10 pr-10 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-[14px] text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary/40 hover:text-text-primary transition-colors cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Password Strength Meter & Checklist */}
        {password && (
          <div className="space-y-2 mt-2 p-3 bg-white/[0.01] border border-white/[0.04] rounded-xl transition-all duration-300">
            {/* Strength Bar */}
            <div className="flex items-center justify-between text-[10px] font-bold text-text-secondary/70 uppercase">
              <span>Security Level</span>
              <span className={strength.score === 1 ? "text-red-400 font-bold" : strength.score === 2 ? "text-amber-400 font-bold" : "text-emerald-400 font-bold"}>
                {strength.text}
              </span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden flex gap-1">
              <div className={`h-full flex-1 rounded-full transition-all duration-300 ${strength.score >= 1 ? strength.color : "bg-white/5"}`} />
              <div className={`h-full flex-1 rounded-full transition-all duration-300 ${strength.score >= 2 ? strength.color : "bg-white/5"}`} />
              <div className={`h-full flex-1 rounded-full transition-all duration-300 ${strength.score >= 3 ? strength.color : "bg-white/5"}`} />
            </div>

            {/* Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1.5 border-t border-white/[0.04] mt-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-colors ${strength.hasMinLength ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-white/10 text-text-secondary/40"}`}>
                  {strength.hasMinLength ? <Check className="h-2 w-2" /> : <X className="h-2 w-2" />}
                </div>
                <span className={strength.hasMinLength ? "text-emerald-400/90" : "text-text-secondary/60"}>Min 6 chars</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-colors ${strength.hasUppercase ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-white/10 text-text-secondary/40"}`}>
                  {strength.hasUppercase ? <Check className="h-2 w-2" /> : <X className="h-2 w-2" />}
                </div>
                <span className={strength.hasUppercase ? "text-emerald-400/90" : "text-text-secondary/60"}>Uppercase</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-colors ${strength.hasNumberOrSpecial ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-white/10 text-text-secondary/40"}`}>
                  {strength.hasNumberOrSpecial ? <Check className="h-2 w-2" /> : <X className="h-2 w-2" />}
                </div>
                <span className={strength.hasNumberOrSpecial ? "text-emerald-400/90" : "text-text-secondary/60"}>Num/Symbol</span>
              </div>
            </div>
          </div>
        )}

        {/* Terms checkbox */}
        <div className="pt-1">
          <label className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-white/[0.08] bg-white/[0.03] text-primary focus:ring-0 focus:outline-none transition-all duration-200 cursor-pointer"
            />
            <span className="text-xs text-text-secondary font-medium leading-tight">
              I agree to the <span className="text-primary hover:underline cursor-pointer">Terms & Conditions</span> and <span className="text-primary hover:underline cursor-pointer">Privacy Policy</span>
            </span>
          </label>
        </div>

        {/* Create Account Button */}
        <motion.button
          whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(37, 99, 255, 0.5)" }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="w-full h-[52px] bg-gradient-to-r from-[#2563FF] to-[#3B82F6] text-white rounded-[14px] font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.2)] disabled:opacity-50 mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Creating Account...</span>
            </>
          ) : (
            "Create Account"
          )}
        </motion.button>
      </form>

      {/* Footer Link */}
      <div className="text-center border-t border-white/[0.08] pt-4 mt-6">
        <span className="text-xs text-text-secondary">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary hover:text-primary-hover font-semibold transition-colors"
          >
            Sign In
          </Link>
        </span>
      </div>
    </motion.div>
  );
};

export default RegisterPage;
