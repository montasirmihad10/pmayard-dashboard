import { lazy } from "react";
import { CiSettings, CiUser } from "react-icons/ci";
import { RiDashboardHorizontalLine } from "react-icons/ri";

import { FaGlobe, FaRegClock, FaServicestack } from "react-icons/fa";
import { FaRegMessage } from "react-icons/fa6";
import { GrResources } from "react-icons/gr";
import { LuBookUser, LuUsers, LuBookOpen, LuGraduationCap } from "react-icons/lu";
import {
  MdOutlineEditCalendar,
  MdOutlineSecurityUpdateWarning,
} from "react-icons/md";
import { TbAirConditioning } from "react-icons/tb";
const Notifications = lazy(() => import("../components/Notifications"));
const Calendar = lazy(() => import("../pages/Main/Calendar/Calendar"));
const DashboardHome = lazy(() => import("../pages/Main/DashboardHome/DashboardHome"));
const GlobalClasses = lazy(() => import("../pages/Main/GlobalData/GlobalClasses"));
const GlobalSubjects = lazy(() => import("../pages/Main/GlobalData/GlobalSubjects"));
const TabbedMessage = lazy(() => import("../pages/Main/Message/TabbedMessage"));
const AssignedProfessional = lazy(() => import("../pages/Main/Parents/AssignedProfessional"));
const Parents = lazy(() => import("../pages/Main/Parents/Parents"));
const Professionals = lazy(() => import("../pages/Main/Professionals/Professionals"));
const Materials = lazy(() => import("../pages/Main/Resources/Materials"));
const Resources = lazy(() => import("../pages/Main/Resources/Resources"));
const Subjects = lazy(() => import("../pages/Main/Resources/Subjects"));
const Sessions = lazy(() => import("../pages/Main/Sessions/Sessions"));
const About = lazy(() => import("../pages/Settings/About"));
const EditAbout = lazy(() => import("../pages/Settings/EditAbout"));
const EditMyProfile = lazy(() => import("../pages/Settings/EditMyProfile"));
const EditPrivacyPolicy = lazy(() => import("../pages/Settings/EditPrivacyPolicy"));
const EditTermsConditions = lazy(() => import("../pages/Settings/EditTermsConditions"));
const MyProfile = lazy(() => import("../pages/Settings/MyProfile"));
const PrivacyPolicy = lazy(() => import("../pages/Settings/PrivacyPolicy"));
const TermsConditions = lazy(() => import("../pages/Settings/TermsConditions"));

export const dashboardItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: RiDashboardHorizontalLine,
    element: <DashboardHome />,
  },
  {
    path: "notifications",
    element: <Notifications />,
  },
  {
    name: "Sessions",
    path: "sessions",
    icon: FaRegClock,
    element: <Sessions />,
  },
  {
    name: "Parents",
    path: "parents",
    icon: LuUsers,
    element: <Parents />,
  },
  {
    path: "parents/assigned-professional/:id",
    icon: LuUsers,
    element: <AssignedProfessional />,
  },
  {
    name: "Professionals",
    path: "professionals",
    icon: LuBookUser,
    element: <Professionals />,
  },
  {
    name: "Resources",
    path: "resources",
    icon: GrResources,
    element: <Resources />,
  },
  {
    path: "resources/subject/:id",
    element: <Subjects />,
  },
  {
    path: "resources/materials/:id",
    element: <Materials />,
  },
  {
    name: "Subjects & classes",
    rootPath: "app-configuration",
    icon: FaGlobe,
    children: [
      {
        name: "Subjects",
        path: "app-configuration/subjects",
        icon: LuBookOpen,
        element: <GlobalSubjects />,
      },
      {
        name: "Classes",
        path: "app-configuration/classes",
        icon: LuGraduationCap,
        element: <GlobalClasses />,
      },
    ],
  },
  {
    name: "Calendar",
    path: "calendar",
    icon: MdOutlineEditCalendar,
    element: <Calendar />,
  },
  {
    name: "Message",
    path: "message",
    icon: FaRegMessage,
    element: <TabbedMessage />,
  },
  {
    name: "Settings",
    rootPath: "settings",
    icon: CiSettings,
    children: [
      {
        name: "Profile",
        path: "settings/profile",
        icon: CiUser,
        element: <MyProfile />,
      },
      {
        path: "settings/profile/edit",
        element: <EditMyProfile />,
      },
      {
        name: "About Us",
        icon: FaServicestack,
        path: "settings/about",
        element: <About />,
      },
      {
        path: "settings/about/edit",
        element: <EditAbout />,
      },
      {
        name: "Terms & Services",
        icon: TbAirConditioning,
        path: "settings/terms",
        element: <TermsConditions />,
      },
      {
        path: "settings/terms/edit",
        element: <EditTermsConditions />,
      },
      {
        name: "Privacy Policy",
        icon: MdOutlineSecurityUpdateWarning,
        path: "settings/privacy",
        element: <PrivacyPolicy />,
      },
      {
        path: "settings/privacy/edit",
        element: <EditPrivacyPolicy />,
      },
    ],
  },
];


