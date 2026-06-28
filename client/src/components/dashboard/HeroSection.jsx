import React from "react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";

const HeroSection = () => {
  const user = useSelector((state) => state.auth.user);
  const displayName = user?.name || "Devansh";

  return (
    <section className="relative w-full flex flex-col items-center justify-center overflow-hidden py-6">
      {/* Background Gradient & Radial Glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        {/* Radial blue glow behind text */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-gradient-to-r from-primary/10 via-indigo-500/5 to-transparent blur-3xl opacity-80 dark:opacity-40" />
        
        {/* Soft linear gradient fading downwards */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center z-10">
        {/* Welcome message */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight text-text-primary mb-3 leading-tight"
        >
          Welcome back, <span className="text-primary glow-text-blue">{displayName}</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="text-text-secondary text-sm sm:text-base md:text-lg font-normal max-w-2xl leading-relaxed mb-6"
        >
          Here's what's happening in your systems today.
        </motion.p>
      </div>

      {/* Large Glowing Blue Arc stretching from left to right below the text */}
      <motion.div
        initial={{ opacity: 0, scaleX: 0.6 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
        className="w-full max-w-[1000px] h-[30px] relative mt-2 select-none pointer-events-none"
      >
        {/* The Arc line */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        
        {/* Glowing blurred background behind the arc line */}
        <div className="absolute inset-x-12 top-0 h-[16px] bg-gradient-to-r from-transparent via-primary/20 to-transparent blur-md rounded-full" />
        <div className="absolute inset-x-24 top-0 h-[30px] bg-gradient-to-r from-transparent via-primary/10 to-transparent blur-xl rounded-full" />
      </motion.div>
    </section>
  );
};

export default HeroSection;
