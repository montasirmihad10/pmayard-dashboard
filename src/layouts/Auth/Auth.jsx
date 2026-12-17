import { Outlet } from "react-router";
import logo from "../../assets/main_logo/main_logo_lms.svg";

export default function Auth() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left — Logo panel */}
        <div className="hidden md:flex flex-col items-center justify-center bg-primary/5 border-r border-gray-100 p-12">
          <img
            className="w-full max-w-[220px] object-contain drop-shadow-sm"
            src={logo}
            alt="LMS Logo"
          />
          <p className="mt-6 text-sm text-gray-500 text-center leading-relaxed">
            Manage your tutoring sessions,<br />parents & professionals in one place.
          </p>
        </div>

        {/* Right — Form panel */}
        <div className="flex flex-col justify-center p-8 md:p-10">
          {/* Mobile logo */}
          <div className="flex justify-center mb-8 md:hidden">
            <img className="w-28 object-contain" src={logo} alt="LMS Logo" />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
