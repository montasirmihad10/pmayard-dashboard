import dayjs from "dayjs";
import { useState } from "react";
import { FaUsers } from "react-icons/fa6";
import { MdOutlineSportsGymnastics } from "react-icons/md";
import { useGetAllStatsQuery } from "../../../redux/features/dashboardHome/dashboardHomeApi";
import { StatCard } from "../../../utils/utils";
import DashboardChart from "./DashboardChart";
import { useAppContext } from "../../../lib/Providers/ContextProvider";

export default function DashboardHome() {
  const [year, setYear] = useState(dayjs().year());
  const { data } = useGetAllStatsQuery(year);

  const totalParents = data?.data?.totalParents ?? "—";
  const totalTutors = data?.data?.totalTutors ?? "—";
  const totalSessions = data?.data?.totalSessions ?? "—";
  const monthlySessions = data?.data?.monthlySessions || [];

  return (
    <div className="space-y-6 p-2 md:p-4">
      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Parents"
          value={totalParents}
          icon={FaUsers}
          colorClass="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Total Tutors"
          value={totalTutors}
          icon={FaUsers}
          colorClass="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          title="Total Sessions"
          value={totalSessions}
          icon={MdOutlineSportsGymnastics}
          colorClass="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Chart */}
      <DashboardChart
        monthlySessions={monthlySessions}
        year={year}
        setYear={setYear}
      />
    </div>
  );
}
