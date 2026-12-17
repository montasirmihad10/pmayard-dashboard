import { DatePicker } from "antd";
import dayjs from "dayjs";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DashboardChart = ({ monthlySessions, year, setYear }) => {
  const handleYearChange = (date) => {
    setYear(date.year());
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h4 className="text-lg sm:text-xl font-bold text-gray-800">
            Monthly Sessions
          </h4>
          <p className="text-xs text-gray-400 mt-0.5">Sessions booked per month</p>
        </div>
        <DatePicker
          picker="year"
          value={dayjs().year(year)}
          onChange={handleYearChange}
          size="middle"
          className="rounded-lg"
        />
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={monthlySessions}
          syncId="monthlyAnalytics"
          margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#f9fafb" }}
            contentStyle={{
              borderRadius: "10px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              border: "1px solid #f0f0f0",
              fontSize: "13px",
            }}
          />
          <Legend
            wrapperStyle={{ paddingTop: "16px", fontSize: "13px", color: "#6b7280" }}
          />
          <Bar
            dataKey="sessions"
            name="Total Sessions"
            fill="#305CDE"
            barSize={28}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DashboardChart;
