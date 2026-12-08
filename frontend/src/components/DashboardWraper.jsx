import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar, Sidebar } from "../components";
import { useStateContext } from "../contexts/ContextProvider";

export default function DashboardWraper() {
  const { activeMenu } = useStateContext();
  return (
    <>
     <div className="flex relative bg-slate-50">

     <div className={`${activeMenu? "w-72": "w-0"} fixed sidebar bg-white border-r border-slate-200 transition-all duration-300 overflow-hidden`}>
      <Sidebar />
    </div>

      <div
        className={
          activeMenu
            ? "bg-slate-50 min-h-screen md:ml-72 w-full"
            : "bg-slate-50 w-full min-h-screen flex-2"
        }
      >
        <div className="fixed md:static bg-white/80 backdrop-blur border-b border-slate-200 navbar w-full">
          <Navbar />
        </div>

        <Outlet />
      </div>
      </div>
    </>
  );
}
