import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Table, Typography } from "antd";
import { useState } from "react";
import {
  useAddGlobalClassMutation,
  useDeleteGlobalClassMutation,
  useGetGlobalClassesQuery,
  useUpdateGlobalClassMutation,
} from "../../../redux/features/globalClassesApi/globalClassesApi";
import { ErrorSwal, SuccessSwal } from "../../../utils/allSwalFire";

const { Title } = Typography;

export default function GlobalClasses() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentClass, setCurrentClass] = useState(null);
  const [form] = Form.useForm();

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);

  const { data, isLoading } = useGetGlobalClassesQuery();
  const classesData = (data?.data || []).filter(item => !item.isDeleted);

  const [addGlobalClass, { isLoading: isAdding }] = useAddGlobalClassMutation();
  const [updateGlobalClass, { isLoading: isUpdating }] = useUpdateGlobalClassMutation();
  const [deleteGlobalClass, { isLoading: isDeleting }] = useDeleteGlobalClassMutation();

  const showAddModal = () => {
    setIsEditMode(false);
    setCurrentClass(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (cls) => {
    setIsEditMode(true);
    setCurrentClass(cls);
    form.setFieldsValue({ name: cls.name });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    form.resetFields();
    setIsModalVisible(false);
  };

  const showDeleteModal = (cls) => {
    setClassToDelete(cls);
    setIsDeleteModalVisible(true);
  };

  const hideDeleteModal = () => {
    setClassToDelete(null);
    setIsDeleteModalVisible(false);
  };

  const onFinish = async (values) => {
    try {
      if (isEditMode) {
        await updateGlobalClass({ id: currentClass._id, name: values.name }).unwrap();
        SuccessSwal({
          title: "Updated Successfully",
          text: `Class "${values.name}" has been updated.`,
        });
      } else {
        await addGlobalClass({ name: values.name }).unwrap();
        SuccessSwal({
          title: "Added Successfully",
          text: `Class "${values.name}" has been added.`,
        });
      }
      handleCancel();
    } catch (error) {
      ErrorSwal({
        title: "Error",
        text: error?.data?.message || "Something went wrong",
      });
    }
  };

  const confirmDelete = async () => {
    if (!classToDelete) return;
    try {
      await deleteGlobalClass(classToDelete._id).unwrap();
      SuccessSwal({
        title: "Deleted!",
        text: "Class has been deleted successfully.",
      });
      hideDeleteModal();
    } catch (error) {
      ErrorSwal({
        title: "Error",
        text: error?.data?.message || "Failed to delete class",
      });
      hideDeleteModal();
    }
  };

  const columns = [
    {
      title: "Class Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => showEditModal(record)}
          />
          <Button
            type="primary"
            danger
            icon={<DeleteOutlined />}
            onClick={() => showDeleteModal(record)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <Title level={2} className="!mb-0">Classes</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={showAddModal}
          size="large"
        >
          Add Class
        </Button>
      </div>

      <Table
        dataSource={classesData}
        columns={columns}
        rowKey="_id"
        loading={isLoading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={isEditMode ? "Edit Class" : "Add Class"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        centered
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="name"
            label="Class Name"
            rules={[{ required: true, message: "Please input the class name!" }]}
          >
            <Input placeholder="Enter class name (e.g., First, Second, College)" />
          </Form.Item>
          <Form.Item className="mb-0 text-right">
            <Button onClick={handleCancel} className="mr-2">
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={isAdding || isUpdating}>
              {isEditMode ? "Update" : "Add"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Confirm Deletion"
        open={isDeleteModalVisible}
        onCancel={hideDeleteModal}
        footer={[
          <Button key="cancel" onClick={hideDeleteModal}>
            Cancel
          </Button>,
          <Button
            key="delete"
            type="primary"
            danger
            loading={isDeleting}
            onClick={confirmDelete}
          >
            Yes, delete
          </Button>,
        ]}
        centered
      >
        <p>Are you sure you want to delete the class <strong>{classToDelete?.name}</strong>?</p>
        <p className="text-gray-500 text-sm mt-2">This action will soft delete the class.</p>
      </Modal>
    </div>
  );
}
