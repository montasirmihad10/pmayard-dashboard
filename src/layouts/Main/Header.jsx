import { useState } from "react";
import UserAvatar from "../../components/UserAvatar";
import { Dropdown } from "antd";
import { BiLogOut } from "react-icons/bi";
import { CiSettings, CiUser } from "react-icons/ci";
import { FaBell } from "react-icons/fa";
import { GiHamburgerMenu } from "react-icons/gi";
import { MdKeyboardArrowDown, MdOutlineLockReset } from "react-icons/md";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import PasswordChangeModalForm from "../../components/PasswordChangeModalForm";
import useLogout from "../../hooks/useLogout";
import { useGetAllNotificationsQuery } from "../../redux/features/notificationApi";


export default function Header({ onMenuClick }) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const handleLogout = useLogout();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const { data: notificationData } = useGetAllNotificationsQuery(
    { page: 1, limit: 10 },
    { refetchOnMountOrArgChange: true }
  );

  const unreadCount = notificationData?.data?.meta?.unreadCount;
  const unreadNotifications =
    typeof unreadCount === "number"
      ? unreadCount
      : (notificationData?.data?.result || []).filter((item) => !item.isRead).length;

  const displayCount = unreadNotifications > 99 ? "99+" : unreadNotifications;
  const displayName = user?.name || user?.user?.name;
  const displayEmail = user?.email || user?.user?.email;

  const menuItems = [
    { key: "profile", icon: <CiUser size={18} />, label: "My Profile" },
    { key: "edit", icon: <CiSettings size={18} />, label: "Edit Profile" },
    { key: "password", icon: <MdOutlineLockReset size={18} />, label: "Change Password" },
    { type: "divider" },
    { key: "logout", icon: <BiLogOut size={18} />, label: "Logout", danger: true },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === "profile") navigate("/settings/profile");
    if (key === "edit") navigate("/settings/profile/edit");
    if (key === "password") setIsPasswordModalOpen(true);
    if (key === "logout") handleLogout();
  };

  const avatarImage = user?.profileImage || user?.user?.profileImage;

  return (
    <header className="sticky top-0 z-20 bg-primary shadow-sm">
      <div className="flex h-16 md:h-[72px] items-center justify-between gap-3 px-3 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            className="lg:hidden -ml-1 p-2 rounded-lg text-white hover:bg-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <GiHamburgerMenu size={22} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base sm:text-lg md:text-xl font-semibold tracking-tight text-white">
              Welcome back{displayName ? `, ${displayName}` : ""}! 👋
            </h1>
            <p className="hidden md:block text-xs text-white/70">
              Fondation LMS admin dashboard
            </p>
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-3 md:gap-4">
          {/* Notification bell */}
          <button
            className="relative rounded-full bg-white/15 p-2 text-white transition-all hover:bg-white/25 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            onClick={() => navigate(`/notifications`)}
            aria-label="View notifications"
          >
            <FaBell className="h-5 w-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white/60 bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                {displayCount}
              </span>
            )}
          </button>

          {/* Profile menu */}
          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{ items: menuItems, onClick: handleMenuClick }}
            popupRender={(menu) => (
              <div className="w-64 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-black/5">
                <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
                  <UserAvatar image={avatarImage} name={displayName} size={40} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {displayName || "Admin"}
                    </p>
                    {displayEmail && (
                      <p className="truncate text-xs text-gray-500">{displayEmail}</p>
                    )}
                  </div>
                </div>
                <div className="p-1 [&_.ant-dropdown-menu]:!shadow-none [&_.ant-dropdown-menu]:!p-0">
                  {menu}
                </div>
              </div>
            )}
          >
            <button
              className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 text-white transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              aria-label="Open profile menu"
            >
              <span className="rounded-full ring-2 ring-white/70">
                <UserAvatar image={avatarImage} name={displayName} size={38} />
              </span>
              <MdKeyboardArrowDown size={18} className="hidden sm:block" />
            </button>
          </Dropdown>
        </div>
      </div>
      <PasswordChangeModalForm
        isModalOpen={isPasswordModalOpen}
        setIsModalOpen={setIsPasswordModalOpen}
      />
    </header>
  );
}
