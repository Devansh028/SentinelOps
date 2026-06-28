import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const AppShell = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-background text-text-primary overflow-hidden relative grid-bg">
      {/* Top radial glow styling */}
      <div className="absolute top-0 left-0 w-full h-[600px] radial-glow pointer-events-none z-0" />
      
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 z-10 font-sans">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
