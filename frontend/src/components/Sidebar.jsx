import React from "react";
import { Link, NavLink } from "react-router-dom";
import { SiShopware } from "react-icons/si";
import { MdOutlineCancel } from "react-icons/md";
import { AiFillHome , AiOutlineDownload , AiOutlineFileSearch } from "react-icons/ai";
import { TooltipComponent } from "@syncfusion/ej2-react-popups";
import { useStateContext } from "../contexts/ContextProvider";
import { useLocation } from "react-router-dom";

const Sidebar = () => {
  const { currentColor, activeMenu, setActiveMenu, screenSize } =
    useStateContext();
  const location = useLocation();

  const handleCloseSideBar = () => {
    if (activeMenu !== undefined && screenSize <= 900) {
      setActiveMenu(false);
    }
  };

  const baseLink =
    "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium mx-3 my-1 transition-colors";
  const activeLink = `${baseLink} bg-[#023e8a]/10 text-[#023e8a]`;
  const normalLink = `${baseLink} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;

  const links = [
    {
      title: "Pages",
      links: [
        {
          name: "dashboard",
          icon: <AiFillHome />,
        },
        {
          name: "upload",
          icon: <AiOutlineDownload />,
        },
        {
          name: "Results",
          icon: <AiOutlineFileSearch />,
        },
      ],
    },
  ];

  if (location.pathname !== "/login") {
    return (
      <div className="h-screen md:overflow-hidden overflow-auto md:hover:overflow-auto pb-10">
        {activeMenu && (
          <>
            <div className="flex justify-between items-center h-16 px-4 border-b border-slate-200">
              <Link
                to="/dashboard"
                onClick={handleCloseSideBar}
                className="flex items-center gap-3 font-bold tracking-tight text-slate-900"
              >
                <span className="h-9 w-9 rounded-xl bg-[#023e8a] text-white flex items-center justify-center text-lg">
                  <SiShopware />
                </span>
                <span className="text-lg">VisualEduTech</span>
              </Link>
              <TooltipComponent content="Menu" position="BottomCenter">
                <button
                  type="button"
                  onClick={() => setActiveMenu(!activeMenu)}
                  style={{ color: currentColor }}
                  className="text-xl rounded-full p-2 hover:bg-slate-100 block md:hidden"
                >
                  <MdOutlineCancel />
                </button>
              </TooltipComponent>
            </div>
            <div className="mt-6">
              {links.map((item) => (
                <div key={item.title}>
                  <p className="text-xs font-semibold text-slate-400 mx-7 mb-2 uppercase tracking-wider">
                    {item.title}
                  </p>
                  {item.links.map((link) => (
                    <NavLink
                      to={`/${link.name.toLowerCase()}`}
                      key={link.name}
                      onClick={handleCloseSideBar}
                      className={({ isActive }) =>
                        isActive ? activeLink : normalLink
                      }
                    >
                      <span className="text-lg">{link.icon}</span>
                      <span className="capitalize">{link.name}</span>
                    </NavLink>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }
  return null;
};

export default Sidebar;
