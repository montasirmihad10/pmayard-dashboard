import { CloseOutlined } from "@ant-design/icons";
import UserAvatar from "../../../components/UserAvatar";
import { Button, Input, Modal, Popconfirm, Table, message } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import {
  useGetAllParentsQuery,
  useRemoveParentMutation,
} from "../../../redux/features/parentsApi/parentsApi";
import { InfoRow, NameCell } from "../../../utils/utils";

/* ===================== TABLE COLUMNS ===================== */
const generateColumns = (showDetails) => [
  {
    title: "SL No.",
    key: "slNo",
    width: 80,
    render: (_, __, index) => (
      <span className="text-gray-500 font-medium">#{index + 1}</span>
    ),
  },
  {
    title: "Full Name",
    key: "fullName",
    render: (_, record) => (
      <NameCell
        name={record.name}
        avatar={record.profileImage}
      />
    ),
  },
  {
    title: "Child's Name",
    dataIndex: "childs_name",
    key: "childs_name",
    render: (val) => val || "—",
  },
  {
    title: "Child's Grade",
    dataIndex: "childs_grade",
    key: "childs_grade",
    render: (val) => val || "—",
  },
  {
    title: "Phone Number",
    dataIndex: "phoneNumber",
    key: "phoneNumber",
    render: (val) => val || "—",
  },
  {
    title: "Relationship",
    dataIndex: "relationship_with_child",
    key: "relationship_with_child",
    render: (relationship) => (
      <span className="font-semibold text-green-600">
        {relationship || "—"}
      </span>
    ),
  },
  {
    title: "Booked Sessions",
    dataIndex: "bookedSessions",
    key: "bookedSessions",
    align: "center",
    sorter: (a, b) => (a.bookedSessions || 0) - (b.bookedSessions || 0),
    render: (sessions) => (
      <span className="font-semibold text-blue-600">
        {sessions ?? 0}
      </span>
    ),
  },
  {
    title: "Action",
    key: "action",
    align: "center",
    render: (_, record) => (
      <Button
        type="primary"
        className="bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold shadow-sm cursor-pointer"
        onClick={() => showDetails(record)}
      >
        View Profile
      </Button>
    ),
  },
];

/* ===================== MAIN COMPONENT ===================== */
export default function Parents() {
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  /* ===================== API ===================== */
  const { data, isFetching, refetch } = useGetAllParentsQuery({
    searchTerm: searchText,
    page: currentPage,
    limit: pageSize,
  });

  const [removeParent, { isLoading: isRemoving }] = useRemoveParentMutation();

  const parentData = data?.data?.result || [];
  const meta = data?.data?.meta || {};
  const totalItems = meta.total || parentData.length || 0;

  /* ===================== HANDLERS ===================== */
  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const showDetailsModal = (record) => {
    setSelectedParent(record);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSelectedParent(null);
  };

  const handleRemoveParent = async () => {
    if (!selectedParent?._id) return;

    try {
      const res = await removeParent(selectedParent._id).unwrap();
      message.success(res?.message || "Parent removed successfully");
      refetch();
      handleModalClose();
    } catch (error) {
      const errorMsg =
        error?.data?.message ||
        error?.error ||
        error?.message ||
        "Failed to remove parent. Please check if there are active bookings.";
      message.error(errorMsg);
    }
  };

  /* ===================== FILTER ===================== */
  const filteredData = parentData
    .filter((parent) => !parent.isDeleted)
    .filter((parent) => {
      if (!searchText.trim()) return true;
      const q = searchText.toLowerCase().trim();
      return (
        parent.name?.toLowerCase().includes(q) ||
        parent.phoneNumber?.toLowerCase().includes(q) ||
        parent.childs_name?.toLowerCase().includes(q)
      );
    });

  const columns = generateColumns(showDetailsModal);


  /* ===================== UI ===================== */
  return (
    <>
      <div className="p-2 md:p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Parents ({totalItems})
          </h1>

          <Input.Search
            placeholder="Search parents by name, child, or phone number..."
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
            dataSource={filteredData}
            loading={isFetching}
            rowKey="_id"
            pagination={{
              current: currentPage,
              pageSize,
              total: totalItems,
              showSizeChanger: false,
              onChange: handlePageChange,
            }}
            scroll={{ x: 750 }}
            rowClassName={() =>
              "hover:bg-blue-50/50 transition duration-150 cursor-pointer"
            }
          />
        </div>
      </div>

      {/* ===================== MODAL ===================== */}
      <Modal
        title={
          <h3 className="text-sm font-semibold tracking-widest uppercase text-blue-600 text-center">
            Parent Information
          </h3>
        }
        open={isModalVisible}
        onCancel={handleModalClose}
        footer={
          <div className="flex flex-col gap-2.5 p-2 sm:p-4">
            <Button
              type="primary"
              className="h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
              onClick={() => {
                handleModalClose();
                navigate(`assigned-professional/${selectedParent?._id}`);
              }}
            >
              View Assigned Professional
            </Button>

            <Popconfirm
              title="Remove this parent?"
              description={`Are you sure you want to remove ${selectedParent?.name}? This cannot be undone.`}
              onConfirm={handleRemoveParent}
              okText="Yes, remove"
              cancelText="Cancel"
              okButtonProps={{ danger: true, loading: isRemoving }}
              placement="top"
            >
              <Button danger loading={isRemoving} className="h-10 rounded-lg cursor-pointer">
                Remove Parent
              </Button>
            </Popconfirm>
          </div>
        }
        closeIcon={<CloseOutlined />}
        width={440}
        centered
      >
        {selectedParent && (
          <div className="flex flex-col items-center py-4 text-gray-700">
            <UserAvatar
              image={selectedParent.profileImage}
              name={selectedParent.name}
              size={84}
              className="shadow-md ring-4 ring-blue-50"
            />

            <h2 className="text-xl font-bold mt-4 mb-5 text-gray-900 text-center">
              {selectedParent.name}
            </h2>

            <div className="w-full max-w-xs space-y-1 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
              <InfoRow label="ID" value={selectedParent._id?.slice(0, 8)} />
              <InfoRow label="Phone" value={selectedParent.phoneNumber} />
              <InfoRow label="Child" value={selectedParent.childs_name} />
              <InfoRow label="Grade" value={selectedParent.childs_grade} />
              <InfoRow
                label="Relationship"
                value={selectedParent.relationship_with_child}
              />
              <InfoRow
                label="Booked"
                value={`${selectedParent.bookedSessions ?? 0} sessions`}
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
