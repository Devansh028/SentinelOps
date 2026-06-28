import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { loginUser, clearAuthError } from "../../redux/slices/authSlice";
import { Key, Mail, AlertCircle, Loader2 } from "lucide-react";

const LoginPage = () => {
  const [email, setEmail] = useState("devansh@example.com");
  const [password, setPassword] = useState("password123");
  const [rememberMe, setRememberMe] = useState(false);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="p-8 bg-[#0b1220]/75 backdrop-blur-[24px] rounded-3xl border border-white/[0.08] shadow-[0_0_80px_rgba(37,99,255,0.15)] relative overflow-hidden flex flex-col w-full text-left"
    >
      {/* Background Lighting highlight */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col mb-6">
        <h2 className="text-2xl font-display font-extrabold text-text-primary tracking-tight">
          Welcome Back
        </h2>
        <p className="text-text-secondary text-xs mt-1.5 font-normal">
          Sign in to access your SentinelOps command center.
        </p>
      </div>

      {/* Auth Error Banner */}
      {error && (
        <div className="mb-4 p-3 bg-danger/10 border border-danger/20 rounded-xl flex items-start gap-2.5 text-danger text-xs animate-in fade-in duration-200">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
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
              className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-xl text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
              placeholder="name@example.com"
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-[10px] font-bold text-text-secondary mb-1.5 uppercase tracking-wider">
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary/40">
              <Key className="h-4 w-4" />
            </span>
            <input
              type="password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full h-[52px] pl-10 pr-4 bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.12] hover:shadow-[0_0_10px_rgba(37,99,255,0.05)] focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-xl text-sm text-text-primary placeholder-text-secondary/35 focus:outline-none focus:shadow-[0_0_18px_rgba(37,99,255,0.25)] transition-all duration-200 disabled:opacity-50"
              placeholder="••••••••"
            />
          </div>
        </div>

        {/* Remember me & Forgot Password */}
        <div className="flex items-center justify-between mt-2 select-none">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/[0.08] bg-white/[0.03] text-primary focus:ring-0 focus:outline-none transition-all duration-200 cursor-pointer"
            />
            <span className="text-xs text-text-secondary font-medium">Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="text-xs text-primary hover:text-primary-hover font-semibold transition-colors"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(37, 99, 255, 0.4)" }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="w-full h-[52px] bg-gradient-to-r from-[#2563FF] to-[#3B82F6] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(37,99,255,0.2)] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Signing In...</span>
            </>
          ) : (
            "Sign In"
          )}
        </motion.button>
      </form>

      {/* Social Login Separator */}
      <div className="relative my-5">
        <div className="absolute inset-y-1/2 left-0 w-full h-px bg-white/[0.08]" />
        <span className="relative z-10 block w-max mx-auto px-4 bg-[#0b1220] text-[9px] font-bold text-text-secondary/40 uppercase tracking-widest leading-none">
          Or continue with
        </span>
      </div>

      {/* Social buttons */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <motion.button
          whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.15)" }}
          whileTap={{ scale: 0.98 }}
          type="button"
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs font-semibold text-text-primary transition-all duration-200 cursor-pointer"
        >
          <motion.svg 
            whileHover={{ scale: 1.1 }}
            className="h-4 w-4" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </motion.svg>
          <span>Google</span>
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.15)" }}
          whileTap={{ scale: 0.98 }}
          type="button"
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.02] border border-white/[0.08] rounded-xl text-xs font-semibold text-text-primary transition-all duration-200 cursor-pointer"
        >
          <motion.svg 
            whileHover={{ scale: 1.1 }}
            className="h-4 w-4" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
          </motion.svg>
          <span>GitHub</span>
        </motion.button>
      </div>

      {/* Footer Link */}
      <div className="text-center border-t border-white/[0.08] pt-4">
        <span className="text-xs text-text-secondary">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-primary hover:text-primary-hover font-semibold transition-colors"
          >
            Create one
          </Link>
        </span>
      </div>
    </motion.div>
  );
};

export default LoginPage;
