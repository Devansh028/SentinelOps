import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const CategoryCard = ({ icon: Icon, title, description, to, linkText = "Explore", accent = "blue" }) => {
  // Define accent-specific styles
  const accentStyles = {
    blue: {
      iconBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/20 group-hover:text-blue-700 dark:group-hover:text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.05)] dark:shadow-[0_0_15px_rgba(59,130,246,0.15)]",
      linkText: "text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300",
      hoverBorder: "group-hover:border-blue-500/30",
      glowShadow: "hover:shadow-[0_10px_30px_rgba(59,130,246,0.1)] dark:hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]"
    },
    purple: {
      iconBg: "bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500/20 group-hover:text-purple-700 dark:group-hover:text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.05)] dark:shadow-[0_0_15px_rgba(168,85,247,0.15)]",
      linkText: "text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300",
      hoverBorder: "group-hover:border-purple-500/30",
      glowShadow: "hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)] dark:hover:shadow-[0_0_30px_rgba(168,85,247,0.2)]"
    },
    green: {
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.05)] dark:shadow-[0_0_15px_rgba(16,185,129,0.15)]",
      linkText: "text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300",
      hoverBorder: "group-hover:border-emerald-500/30",
      glowShadow: "hover:shadow-[0_10px_30px_rgba(16,185,129,0.1)] dark:hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]"
    }
  };

  const style = accentStyles[accent] || accentStyles.blue;

  return (
    <Link to={to} className="block group">
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`h-[240px] flex flex-col justify-between p-6 glass-panel rounded-2xl transition-all duration-300 ${style.hoverBorder} ${style.glowShadow}`}
      >
        <div>
          {Icon && (
            <div className={`mb-4 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${style.iconBg}`}>
              <Icon className="h-6 w-6" />
            </div>
          )}
          <h3 className="text-xl font-display font-bold text-text-primary mb-2">
            {title}
          </h3>
          <p className="text-text-secondary text-sm leading-relaxed">
            {description}
          </p>
        </div>
        
        <div className={`flex items-center gap-1 text-sm font-semibold transition-colors duration-300 mt-auto ${style.linkText}`}>
          <span>{linkText}</span>
        </div>
      </motion.div>
    </Link>
  );
};

export default CategoryCard;
