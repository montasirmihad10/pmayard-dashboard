import { Input, Table } from "antd";
import { useMemo, useState } from "react";
import { useGetAllSessionQuery } from "../../../redux/features/sessionApi/sessionApi";
import { NameCell } from "../../../utils/utils";

const getStatusStyles = (status) => {
  switch (status) {
    case "Upcoming":
      return {
        className: "bg-orange-100 text-orange-600 border-orange-200",
      };
    case "Completed":
      return {
        className: "bg-blue-50 text-blue-600 border-blue-200",
      };
    case "Canceled":
      return {
        className: "bg-red-50 text-red-600 border-red-200",
      };
    default:
      return {
        className: "bg-gray-100 text-gray-700 border-gray-200",
      };
  }
};

/**
 * Formats the real scheduled session date and time.
 * Prioritizes scheduled session fields (date/sessionDate and time/sessionTime/timeSlot)
 * with graceful fallback to createdAt if no explicit schedule was given.
 */
const formatSessionDateTime = (record) => {
  if (!record) return "—";

  // 1. Resolve Session Date
  const rawDate =
    record.date ||
    record.sessionDate ||
    record.scheduledDate ||
    record.createdAt ||
    null;

  let datePart = "";
  if (rawDate) {
    try {
      const d = new Date(rawDate);
      if (!isNaN(d.getTime())) {
        datePart = d.toLocaleDateString();
      } else {
        datePart = String(rawDate);
      }
    } catch {
      datePart = String(rawDate);
    }
  }

  // 2. Resolve Session Time
  let timePart = "";
  const rawTime =
    record.time ||
    record.sessionTime ||
    record.timeSlot ||
    record.slot ||
    null;

  if (rawTime) {
    if (typeof rawTime === "string") {
      timePart = rawTime;
    } else if (typeof rawTime === "object") {
      if (rawTime.startTime && rawTime.endTime) {
        timePart = `${rawTime.startTime} - ${rawTime.endTime}`;
      } else if (rawTime.start && rawTime.end) {
        timePart = `${rawTime.start} - ${rawTime.end}`;
      } else if (rawTime.time) {
        timePart = String(rawTime.time);
      } else {
        timePart = Object.values(rawTime).filter(Boolean).join(" - ");
      }
    }
  } else if (record.startTime) {
    timePart = record.endTime
      ? `${record.startTime} - ${record.endTime}`
      : String(record.startTime);
  } else if (rawDate) {
    // If no separate time field, extract time from rawDate if non-zero
    try {
      const d = new Date(rawDate);
      if (!isNaN(d.getTime()) && (d.getHours() !== 0 || d.getMinutes() !== 0)) {
        timePart = d.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    } catch {}
  }

  if (datePart && timePart) {
    return `${datePart} at ${timePart}`;
  }
  return datePart || timePart || "—";
};

const formatSubject = (val) => {
  if (!val) return "—";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    return (
      val.name ||
      val.title ||
      Object.values(val).filter(Boolean).join(", ") ||
      "—"
    );
  }
  return String(val);
};

const columns = [
  {
    title: "Session ID",
    dataIndex: "code",
    key: "code",
    width: 120,
    render: (text) => (
      <span className="text-gray-500 font-medium">#{text}</span>
    ),
  },
  {
    title: "Professional Name",
    key: "professionalName",
    render: (_, record) => (
      <NameCell
        name={record?.professional?.name}
        avatar={record?.professional?.profileImage}
      />
    ),
  },
  {
    title: "Parent Name",
    key: "parentName",
    render: (_, record) => (
      <NameCell
        name={record?.parent?.name}
        avatar={record?.parent?.profileImage}
      />
    ),
  },
  {
    title: "Subject",
    dataIndex: "subject",
    key: "subject",
    render: (text) => formatSubject(text),
  },
  {
    title: "Date & Time",
    key: "dateTime",
    defaultSortOrder: "descend",
    sorter: (a, b) => {
      const getTimestamp = (item) => {
        const raw =
          item?.date || item?.sessionDate || item?.scheduledDate || item?.createdAt;
        if (!raw) return 0;
        const t = new Date(raw).getTime();
        return isNaN(t) ? 0 : t;
      };
      return getTimestamp(a) - getTimestamp(b);
    },
    render: (_, record) => (
      <span className="text-gray-700 font-medium">
        {formatSessionDateTime(record)}
      </span>
    ),
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    align: "center",
    render: (status) => {
      const styles = getStatusStyles(status);
      return (
        <span
          className={`inline-block px-3 py-1 text-xs font-semibold uppercase rounded-full border ${styles.className}`}
        >
          {status || "Pending"}
        </span>
      );
    },
  },
];

export default function Sessions() {
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading, isFetching } = useGetAllSessionQuery({
    searchTerm: searchText,
    page: currentPage,
    limit: pageSize,
  });

  const sessionsList = useMemo(() => {
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.result)) return data.data.result;
    if (Array.isArray(data?.result)) return data.result;
    if (Array.isArray(data)) return data;
    return [];
  }, [data]);

  const meta = data?.meta || data?.data?.meta || {};
  const totalItems = meta?.total || sessionsList.length || 0;

  const tableDataSource = useMemo(() => {
    // Always render newest session first (descending by session date / createdAt)
    const sorted = [...sessionsList].sort((a, b) => {
      const getTimestamp = (item) => {
        const raw =
          item?.date || item?.sessionDate || item?.scheduledDate || item?.createdAt;
        if (!raw) return 0;
        const t = new Date(raw).getTime();
        return isNaN(t) ? 0 : t;
      };
      return getTimestamp(b) - getTimestamp(a);
    });

    return sorted.map((item) => ({
      ...item,
      key: item?._id,
    }));
  }, [sessionsList]);

  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page, limit) => {
    setCurrentPage(page);
    setPageSize(limit);
  };

  return (
    <div className="p-2 md:p-4 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
          Sessions ({totalItems})
        </h1>

        <Input.Search
          placeholder="Search sessions by ID, tutor, parent, or subject..."
          allowClear
          enterButton="Search"
          size="large"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            if (!e.target.value) setCurrentPage(1);
          }}
          onSearch={handleSearch}
          className="w-full sm:max-w-xs md:max-w-md"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <Table
          columns={columns}
          dataSource={tableDataSource}
          loading={isLoading || isFetching}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: totalItems,
            showSizeChanger: false,
            onChange: handlePageChange,
          }}
          scroll={{ x: 800 }}
          className="w-full"
          rowClassName={() => "hover:bg-blue-50/40 transition-colors"}
        />
      </div>
    </div>
  );
}
