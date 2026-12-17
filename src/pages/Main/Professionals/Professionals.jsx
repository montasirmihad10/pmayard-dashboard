import UserAvatar from "../../../components/UserAvatar";
import { Button, Input, message, Modal, Popconfirm, Table } from "antd";
import { useEffect, useState } from "react";
import { useGetAllProfessionalQuery } from "../../../redux/features/professionalApi/professionalApi";
import { InfoRow, NameCell, getImageUrl } from "../../../utils/utils";
import { useRemoveProfessionalMutation } from "../../../redux/features/parentsApi/parentsApi";

const processProfessionalData = (apiData) => {
  if (!apiData || !apiData.data) return [];
  return (apiData.data.result || [])
    ?.filter((item) => !item.isDeleted)
    .map((item, index) => ({
      key: item._id,
      _id: item._id,
      slNo: `#${(index + 1).toString().padStart(4, "0")}`,
      fullName: item.name,
      avatar: getImageUrl(item.profileImage),
      email: item.email,
      phoneNumber: item.phoneNumber,
      subjects: Array.isArray(item.subjects)
        ? item.subjects.join(", ")
        : item.subjects || "—",
      qualification: item.qualification || "—",
      bio: item.bio || "N/A",
      totalSessions: item.totalSessions ?? 0,
      isDeleted: item.isDeleted,
    }));
};

const generateColumns = (showDetails) => [
  {
    title: "SL No.",
    dataIndex: "slNo",
    key: "slNo",
    width: 90,
    render: (text) => <span className="text-gray-500 font-medium">{text}</span>,
  },
  {
    title: "Full Name",
    dataIndex: "fullName",
    key: "fullName",
    render: (_, record) => (
      <NameCell name={record.fullName} avatar={record.avatar} />
    ),
  },
  {
    title: "Email",
    dataIndex: "email",
    key: "email",
    render: (text) => text || "—",
  },
  {
    title: "Phone Number",
    dataIndex: "phoneNumber",
    key: "phoneNumber",
    render: (text) => text || "—",
  },
  {
    title: "Subjects",
    dataIndex: "subjects",
    key: "subjects",
  },
  {
    title: "Total Sessions",
    dataIndex: "totalSessions",
    key: "totalSessions",
    align: "center",
    sorter: (a, b) => (a.totalSessions || 0) - (b.totalSessions || 0),
    render: (sessions) => (
      <span className="font-semibold text-blue-600">{sessions}</span>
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

export default function ProfessionalsList() {
  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: apiResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllProfessionalQuery({
    searchTerm: searchText,
    page: currentPage,
    limit: pageSize,
  });

  const [removeProfessional, { isLoading: isRemoving }] =
    useRemoveProfessionalMutation();

  const totalProfessionals = apiResponse?.data?.meta?.total || 0;
  const professionalsData = processProfessionalData(apiResponse);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText]);

  const handleSearch = (value) => {
    setSearchText(value);
  };

  const showDetailsModal = (record) => {
    setSelectedProfessional(record);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSelectedProfessional(null);
  };

  const handleRemove = async () => {
    if (!selectedProfessional) return;
    try {
      const res = await removeProfessional(selectedProfessional._id).unwrap();
      message.success(
        res?.message || `${selectedProfessional.fullName} removed successfully`,
      );
      refetch();
      handleModalClose();
    } catch (err) {
      const errorMsg =
        err?.data?.message ||
        err?.error ||
        err?.message ||
        "Failed to remove professional. Please try again.";
      message.error(errorMsg);
    }
  };

  const columns = generateColumns(showDetailsModal);

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const modalTitle = (
    <div className="text-center">
      <h3 className="text-sm font-semibold tracking-widest uppercase text-blue-600">
        Professional Information
      </h3>
    </div>
  );

  const customFooter = (
    <div className="flex flex-col space-y-3 p-2 sm:p-4">
      <Popconfirm
        title="Remove this professional?"
        description={`Are you sure you want to remove ${selectedProfessional?.fullName}? This action cannot be undone.`}
        okText="Yes, remove"
        cancelText="Cancel"
        okButtonProps={{ danger: true, loading: isRemoving }}
        onConfirm={handleRemove}
        placement="top"
      >
        <Button
          danger
          type="primary"
          loading={isRemoving}
          className="h-11 bg-red-600 hover:bg-red-700 font-semibold text-base rounded-lg w-full cursor-pointer"
        >
          Remove Professional
        </Button>
      </Popconfirm>
    </div>
  );


  return (
    <>
      <div className="p-2 md:p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
            Professionals ({totalProfessionals})
          </h1>

          <Input.Search
            placeholder="Search professionals by name, email, or subject..."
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
        <div className="rounded-xl shadow-sm border border-gray-100 bg-white overflow-hidden">
          <Table
            columns={columns}
            dataSource={professionalsData}
            loading={isLoading || isFetching}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              total: totalProfessionals,
              showSizeChanger: false,
            }}
            onChange={handleTableChange}
            scroll={{ x: 800 }}
            className="w-full professional-table"
            rowKey="_id"
            rowClassName={() =>
              "hover:bg-blue-50/50 transition duration-150 ease-in-out cursor-pointer"
            }
          />
        </div>
      </div>

      <Modal
        title={modalTitle}
        open={isModalVisible}
        onCancel={handleModalClose}
        footer={customFooter}
        width={440}
        centered
        className="professional-profile-modal"
      >
        {selectedProfessional && (
          <div className="flex flex-col items-center py-4 text-gray-700 bg-white rounded-lg">
            <UserAvatar
              image={selectedProfessional.avatar}
              name={selectedProfessional.fullName}
              size={84}
              className="shadow-md ring-4 ring-blue-50"
            />
            <p className="mt-3 text-xs tracking-wide text-gray-400">
              Professional Details
            </p>
            <h2 className="text-xl font-bold text-gray-900 mb-5 text-center">
              {selectedProfessional.fullName}
            </h2>
            <div className="w-full max-w-xs text-left text-sm space-y-1 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
              <InfoRow label="SL No." value={selectedProfessional.slNo} />
              <InfoRow
                label="Full name"
                value={selectedProfessional.fullName}
              />
              <InfoRow label="Email" value={selectedProfessional.email} />
              <InfoRow label="Phone" value={selectedProfessional.phoneNumber} />
              <InfoRow label="Subjects" value={selectedProfessional.subjects} />
              <InfoRow
                label="Qualification"
                value={selectedProfessional.qualification}
              />
              <InfoRow label="Bio" value={selectedProfessional.bio || "N/A"} />
              <InfoRow
                label="Sessions"
                value={`${selectedProfessional.totalSessions} sessions`}
                valueClass="font-semibold text-blue-600"
              />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
