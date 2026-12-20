import { Skeleton } from "antd";
import UserAvatar from "../../../components/UserAvatar";
import { useState } from "react";
import { FiUsers } from "react-icons/fi";
import { isDefaultAvatar } from "../../../utils/utils";

const resolveMediaUrl = (value) => {
  if (!value) return null;
  const raw =
    typeof value === "string" ? value : value?.url || value?.path || null;
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed === "null" ||
    trimmed === "undefined" ||
    trimmed === "/" ||
    trimmed === "public/images/group_default.png" ||
    trimmed.endsWith("/images/group_default.png")
  ) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const base = (import.meta.env.VITE_IMAGE_URL || "").replace(/\/$/, "");
  const path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${path}`;
};

/** Returns a real image URL when the group has one; otherwise null. */
export const getGroupAvatarUrl = (item) => {
  const candidate =
    item?.conversationImage ||
    item?.groupImage ||
    item?.image ||
    item?.avatar ||
    item?.profileImage ||
    null;
  // Never treat the placeholder screenshot as a real group image.
  if (isDefaultAvatar(candidate)) return null;
  return resolveMediaUrl(candidate);
};

/** Always-visible group avatar: image if available, else Users icon badge. */
export function GroupAvatar({ item, name, size = 40, className = "" }) {
  const remoteUrl = getGroupAvatarUrl(item);
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(remoteUrl) && !failed;
  const px = typeof size === "number" ? `${size}px` : size;

  if (showImage) {
    return (
      <img
        src={remoteUrl}
        alt={name || "Group"}
        className={`rounded-full object-cover flex-shrink-0 bg-blue-50 ${className}`}
        style={{ width: px, height: px }}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className={`rounded-full flex-shrink-0 flex items-center justify-center bg-blue-100 text-blue-600 ${className}`}
      style={{ width: px, height: px }}
      aria-label={name || "Group"}
      title={name || "Group"}
    >
      <FiUsers size={Math.max(14, Math.floor((parseInt(size, 10) || 40) * 0.45))} />
    </div>
  );
}

export default function MessageSidebar({
  type,
  list,
  selectedUser,
  handleSelectUser,
  isLoading,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const filteredList = (list || []).filter((item) => {
    if (!searchQuery.trim()) return true;
    const isGroup = item.type === "group" || type === "group";
    const name = isGroup
      ? item.conversationName || ""
      : item.otherUser?.name || item.otherUser?.roleId?.name || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase().trim());
  });

  return (
    <div
      className={`bg-white border-r border-gray-200 flex-col h-full w-full sm:w-1/3 lg:w-1/4 flex-shrink-0 ${
        selectedUser ? "hidden sm:flex" : "flex"
      }`}
    >
      <div className="p-3 border-b bg-white flex flex-col gap-2 flex-shrink-0">
        <h3 className="text-lg font-bold text-gray-800 capitalize">
          {type === "group" ? "Groups" : "Chats"}
        </h3>
        <input
          type="text"
          placeholder={
            type === "group"
              ? "Search groups & announcements..."
              : "Search conversations by name..."
          }
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
        />
      </div>

      <ul className="flex-1 overflow-y-auto">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3 border-b">
              <Skeleton.Avatar active size={40} shape="circle" />
              <div className="flex-1 min-w-0">
                <Skeleton title={{ width: "60%" }} paragraph={{ rows: 1, width: "90%" }} active />
              </div>
            </li>
          ))
        ) : filteredList.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-gray-400">
            {searchQuery ? "No matching contacts found" : "No chats available"}
          </li>
        ) : (
          filteredList.map((item) => {
            const isGroup = item.type === "group" || type === "group";
            let name;
            let avatarSrc;

            if (isGroup) {
              name = item.conversationName || "Unnamed Group";
            } else {
              const otherUser = item.otherUser || {};
              const role = otherUser.roleId || {};
              name = role.name || "N/A";
              avatarSrc = resolveMediaUrl(role.profileImage);
            }

            const lastMessageText =
              item.lastMsg?.message_type === "attachments"
                ? "📎 Attachment"
                : item.lastMsg?.message_text || "Start a chat...";
            const lastMessageTime = formatTime(item.lastMsg?.createdAt);

            return (
              <li
                key={item._id}
                onClick={() => handleSelectUser(item)}
                className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer border-b hover:bg-gray-50 transition-colors ${
                  selectedUser?._id === item._id
                    ? "bg-blue-50/80 border-l-4 border-blue-500"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {isGroup ? (
                    <GroupAvatar item={item} name={name} size={40} />
                  ) : (
                    <UserAvatar image={avatarSrc} name={name} size={40} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 text-sm truncate">{name}</p>
                    <p className="text-xs text-gray-500 truncate w-full">
                      {lastMessageText}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-gray-400 flex-shrink-0 ml-1">
                  {lastMessageTime}
                </span>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
