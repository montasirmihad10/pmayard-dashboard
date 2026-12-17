import { createElement, useState } from "react";
import { BiLogOut } from "react-icons/bi";
import { IoClose } from "react-icons/io5";
import { MdOutlineArrowRight } from "react-icons/md";
import { NavLink, useLocation } from "react-router";
import main_logo from "../../assets/main_logo/main_logo_lms.svg";
import { dashboardItems } from "../../constants/router.constants";
import useLogout from "../../hooks/useLogout";
import { routeLinkGenerators } from "../../utils/routeLinkGenerators";

const SubMenu = ({ children, rootPath, location, openName, name, onClose }) => {
  const isSubmenuOpen =
    name === openName?.name ||
    (location.pathname.includes(rootPath) && !openName.name);

  return (
    <div
      className={`pl-8 pr-4 space-y-0.5 transition-all duration-300 overflow-hidden ${
        isSubmenuOpen ? "max-h-96 pt-1 pb-1" : "max-h-0"
      }`}
    >
      {children?.map(({ subName, subPath, subIcon }, index) => (
        <NavLink
          key={index}
          to={subPath}
          onClick={() => onClose && onClose()}
          className={({ isActive }) =>
            isActive
              ? "bg-primary/80 text-white w-full px-3 py-1.5 flex items-center justify-start gap-2 transition-all rounded-lg shadow-sm"
              : "text-gray-700 hover:text-white hover:bg-primary/70 w-full px-3 py-1.5 flex items-center justify-start gap-2 transition-all rounded-lg"
          }
        >
          <div className="flex-shrink-0">
            {createElement(subIcon, { size: "16" })}
          </div>
          <span className="text-sm truncate">{subName}</span>
        </NavLink>
      ))}
    </div>
  );
};

export default function Sidebar({ onClose }) {
  const location = useLocation();
  const [openName, setOpenName] = useState({});

  const handleLogOut = useLogout();

  return (
    <div className="w-full h-full flex flex-col border-r border-gray-100 shadow-sm bg-white">
      <div className="h-full flex flex-col justify-between pt-4 px-4 lg:px-5">
        {/* Logo and Close Button */}
        <div className="pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={main_logo}
                className="w-13 h-13 md:w-15 md:h-15 object-contain flex-shrink-0"
                alt="Fondation LMS Logo"
              />
              <div className="min-w-0 flex flex-col">
                <span className="font-bold text-gray-900 text-base md:text-lg leading-tight truncate">
                  Fondation LMS
                </span>
                <span className="text-xs text-gray-400 font-medium tracking-wide">
                  Dashboard
                </span>
              </div>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                aria-label="Close sidebar"
              >
                <IoClose size={22} className="text-gray-600" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <ul className="mt-5 flex-1 overflow-y-auto space-y-0.5 lg:space-y-1 text-gray-800 pr-1 no-scrollbar">
          {routeLinkGenerators(dashboardItems).map(
            ({ name, icon, path, children, rootPath }, indx) => {
              const isMenuActive =
                name === openName?.name ||
                (location.pathname.includes(rootPath) && !openName.name);

              return children?.length ? (
                <li key={indx} className="overflow-hidden">
                  <button
                    aria-label="Toggle submenu"
                    onClick={() =>
                      setOpenName((c) => ({
                        name: c?.name === name ? null : name,
                      }))
                    }
                    className={`outline-none w-full px-3 lg:px-4 py-2 lg:py-2.5 flex items-center justify-between gap-2 text-sm lg:text-base transition-all rounded-lg ${
                      isMenuActive
                        ? "bg-primary/80 text-white shadow-sm"
                        : "hover:text-white hover:bg-primary/70 text-gray-700"
                    }`}
                  >
                    <div className="flex items-center justify-start gap-2 lg:gap-3">
                      <div className="flex-shrink-0">
                        {createElement(icon, { size: "18" })}
                      </div>
                      <span className="truncate font-medium">{name}</span>
                    </div>
                    <MdOutlineArrowRight
                      className={`flex-shrink-0 transition-transform duration-300 ${
                        isMenuActive ? "rotate-90 text-white" : "text-gray-400"
                      }`}
                      size={18}
                    />
                  </button>
                  <SubMenu
                    children={children}
                    rootPath={rootPath}
                    location={location}
                    openName={openName}
                    name={name}
                    onClose={onClose}
                  />
                </li>
              ) : (
                <li key={indx}>
                  <NavLink
                    to={path}
                    onClick={() => onClose && onClose()}
                    className={({ isActive }) =>
                      isActive
                        ? "bg-primary/80 text-white shadow-sm w-full px-3 lg:px-4 py-2 lg:py-2.5 flex items-center justify-start gap-2 lg:gap-3 text-sm lg:text-base transition-all rounded-lg font-medium"
                        : "text-gray-700 hover:text-white hover:bg-primary/70 w-full px-3 lg:px-4 py-2 lg:py-2.5 flex items-center justify-start gap-2 lg:gap-3 text-sm lg:text-base transition-all rounded-lg font-medium"
                    }
                  >
                    <div className="flex-shrink-0">
                      {createElement(icon, { size: "18" })}
                    </div>
                    <span className="truncate">{name}</span>
                  </NavLink>
                </li>
              );
            }
          )}
        </ul>

        {/* Logout Button */}
        <div className="py-4 lg:py-5 border-t border-gray-100 mt-2">
          <button
            onClick={handleLogOut}
            className="bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white w-full px-4 py-2.5 lg:py-3 flex justify-center items-center gap-2 rounded-lg text-sm lg:text-base transition-all font-medium shadow-sm"
          >
            <BiLogOut className="text-white" size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
