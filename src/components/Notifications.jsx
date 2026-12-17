import { Pagination } from "antd";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useState } from "react";
import { FaArrowLeft, FaBell, FaCheckDouble } from "react-icons/fa";
import { useNavigate } from "react-router";
import {
  useGetAllNotificationsQuery,
  useReadNotificationMutation,
  useReadAllNotificationsMutation,
} from "../redux/features/notificationApi";
import CustomLoading from "../utils/CustomLoading";

dayjs.extend(relativeTime);

const NotificationItem = ({ id, title, time, isNew = false, onMarkRead }) => (
  <div
    onClick={() => isNew && onMarkRead && onMarkRead(id)}
    className={`flex items-start p-4 border-b border-gray-100 transition duration-150 cursor-pointer ${
      isNew
        ? "bg-blue-50/60 hover:bg-blue-50 border-l-4 border-l-primary"
        : "hover:bg-gray-50 border-l-4 border-l-transparent"
    }`}
  >
    <div
      className={`flex-shrink-0 mr-4 p-2 rounded-full mt-0.5 ${
        isNew ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-400"
      }`}
    >
      <FaBell className="w-5 h-5" />
    </div>

    <div className="flex-grow">
      <div className="flex items-center justify-between">
        <p
          className={`text-base leading-snug ${
            isNew ? "text-gray-900 font-semibold" : "text-gray-700 font-normal"
          }`}
        >
          {title}
        </p>
        {isNew && (
          <span className="flex-shrink-0 ml-2 inline-block w-2.5 h-2.5 bg-primary rounded-full"></span>
        )}
      </div>
      <p className="text-gray-500 text-xs mt-1">{time}</p>
    </div>
  </div>
);

export default function Notifications() {
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, isFetching } = useGetAllNotificationsQuery({
    page: currentPage,
    limit: pageSize,
  });

  const [readNotification] = useReadNotificationMutation();
  const [readAllNotifications, { isLoading: isReadingAll }] =
    useReadAllNotificationsMutation();

  const notifications = data?.data?.result || [];
  const totalNotifications = data?.data?.meta?.total || 0;
  const unreadCount = data?.data?.meta?.unreadCount;
  const apiCurrentPage = data?.data?.meta?.page || 1;
  const apiPageSize = data?.data?.meta?.limit || 10;

  const hasUnread =
    typeof unreadCount === "number"
      ? unreadCount > 0
      : notifications.some((item) => !item.isRead);

  const formattedNotifications = notifications.map((item) => ({
    id: item._id,
    title: item.message,
    time: dayjs(item.createdAt).fromNow(),
    isNew: !item.isRead,
  }));

  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await readNotification(id).unwrap();
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await readAllNotifications().unwrap();
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  return (
    <div className="min-h-screen bg-white mx-auto shadow-lg rounded-lg overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full text-gray-700 hover:bg-gray-100 transition duration-150 cursor-pointer"
            aria-label="Go back to previous page"
          >
            <FaArrowLeft className="w-5 h-5" />
          </button>

          <h3 className="text-xl font-semibold ml-3 text-gray-900">
            All Notifications
          </h3>
          {hasUnread && typeof unreadCount === "number" && (
            <span className="ml-3 px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary rounded-full">
              {unreadCount} unread
            </span>
          )}
        </div>

        {hasUnread && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={isReadingAll}
            className="text-sm font-medium text-primary hover:text-primary/80 transition px-3 py-1.5 rounded-md hover:bg-primary/10 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <FaCheckDouble className="w-3.5 h-3.5" />
            {isReadingAll ? "Marking..." : "Mark all as read"}
          </button>
        )}
      </header>

      <div className="divide-y divide-gray-100 min-h-[500px]">
        {isFetching && (
          <div className="flex justify-center items-center h-64">
            <CustomLoading />
          </div>
        )}

        {!isFetching &&
          formattedNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              id={notification.id}
              title={notification.title}
              time={notification.time}
              isNew={notification.isNew}
              onMarkRead={handleMarkAsRead}
            />
          ))}

        {!isFetching && formattedNotifications.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <FaBell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-base font-medium">You are all caught up!</p>
            <p className="text-sm text-gray-400 mt-1">No notifications found.</p>
          </div>
        )}
      </div>

      {!isFetching && totalNotifications > 0 && (
        <div className="flex justify-end p-4 border-t border-gray-200">
          <Pagination
            current={apiCurrentPage}
            pageSize={apiPageSize}
            total={totalNotifications}
            onChange={handlePageChange}
            showSizeChanger
            pageSizeOptions={["10", "20", "50"]}
            responsive={true}
          />
        </div>
      )}
    </div>
  );
}
