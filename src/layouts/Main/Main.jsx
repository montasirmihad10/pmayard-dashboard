import { Suspense, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import Sidebar from "./Sidebar";
import CustomLoading from "../../utils/CustomLoading";
import { getFCMToken, onMessageListener } from "../../utils/firebase";
import { useUpdateFCMTokenMutation } from "../../redux/features/user/userApi";
import baseApi from "../../redux/api/baseApi";

// Shown inside the content area only, while a page's code chunk downloads.
// Sidebar and header stay on screen.
const ContentFallback = () => (
  <>
    <div className="fixed top-0 left-0 right-0 z-50 h-0.5 overflow-hidden bg-primary/10">
      <div className="route-progress-bar h-full w-full bg-primary" />
    </div>
    <CustomLoading className="min-h-[50vh]" />
  </>
);

export default function Main() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  // Session still being verified on first load: keep the shell visible and
  // show the loader only where the page will appear.
  const isCheckingSession = user?.role !== "admin";
  const [updateFCMToken] = useUpdateFCMTokenMutation();

  const toggleSidebar = () => setIsSidebarOpen((v) => !v);
  const closeSidebar = () => setIsSidebarOpen(false);

  // Start every page at the top and close the mobile drawer on navigation.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsSidebarOpen(false);
  }, [pathname]);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    // Acquire / verify FCM token for the session
    getFCMToken().then((token) => {
      if (token) {
        updateFCMToken(token).unwrap().catch((err) => {
          console.error("Failed to sync FCM token to backend:", err);
        });
      }
    });

    // Listen to foreground notifications while tab is open
    const unsubscribe = onMessageListener(() => {
      dispatch(baseApi.util.invalidateTags(["notification"]));
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [updateFCMToken, dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 text-start">
      {/* Sidebar: fixed width, off-canvas drawer below lg */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 xl:w-72 transition-transform duration-300 ease-out ${
          isSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar onClose={closeSidebar} />
      </aside>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] transition-opacity duration-300 lg:hidden ${
          isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Main column */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64 xl:pl-72">
        <Header onMenuClick={toggleSidebar} />

        <main className="flex-1 p-3 md:p-5">
          {isCheckingSession ? (
            <ContentFallback />
          ) : (
            <Suspense fallback={<ContentFallback />}>
              <Outlet />
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
}
