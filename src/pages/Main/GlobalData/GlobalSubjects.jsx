import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Table, Typography } from "antd";
import { useState } from "react";
import {
  useAddGlobalSubjectMutation,
  useDeleteGlobalSubjectMutation,
  useGetGlobalSubjectsQuery,
  useUpdateGlobalSubjectMutation,
} from "../../../redux/features/globalSubjectsApi/globalSubjectsApi";
import { ErrorSwal, SuccessSwal } from "../../../utils/allSwalFire";

const { Title } = Typography;

export default function GlobalSubjects() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentSubject, setCurrentSubject] = useState(null);
  const [form] = Form.useForm();

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState(null);

  const { data, isLoading } = useGetGlobalSubjectsQuery();
  const subjectsData = (data?.data || []).filter(item => !item.isDeleted);

  const [addGlobalSubject, { isLoading: isAdding }] = useAddGlobalSubjectMutation();
  const [updateGlobalSubject, { isLoading: isUpdating }] = useUpdateGlobalSubjectMutation();
  const [deleteGlobalSubject, { isLoading: isDeleting }] = useDeleteGlobalSubjectMutation();

  const showAddModal = () => {
    setIsEditMode(false);
    setCurrentSubject(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (subject) => {
    setIsEditMode(true);
    setCurrentSubject(subject);
    form.setFieldsValue({ name: subject.name });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    form.resetFields();
    setIsModalVisible(false);
  };

  const showDeleteModal = (subject) => {
    setSubjectToDelete(subject);
    setIsDeleteModalVisible(true);
  };

  const hideDeleteModal = () => {
    setSubjectToDelete(null);
    setIsDeleteModalVisible(false);
  };

  const onFinish = async (values) => {
    try {
      if (isEditMode) {
        await updateGlobalSubject({ id: currentSubject._id, name: values.name }).unwrap();
        SuccessSwal({
          title: "Updated Successfully",
          text: `Subject "${values.name}" has been updated.`,
        });
      } else {
        await addGlobalSubject({ name: values.name }).unwrap();
        SuccessSwal({
          title: "Added Successfully",
          text: `Subject "${values.name}" has been added.`,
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
    if (!subjectToDelete) return;
    try {
      await deleteGlobalSubject(subjectToDelete._id).unwrap();
      SuccessSwal({
        title: "Deleted!",
        text: "Subject has been deleted successfully.",
      });
      hideDeleteModal();
    } catch (error) {
      ErrorSwal({
        title: "Error",
        text: error?.data?.message || "Failed to delete subject",
      });
      hideDeleteModal();
    }
  };

  const columns = [
    {
      title: "Subject Name",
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
        <Title level={2} className="!mb-0">Subjects</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={showAddModal}
          size="large"
        >
          Add Subject
        </Button>
      </div>

      <Table
        dataSource={subjectsData}
        columns={columns}
        rowKey="_id"
        loading={isLoading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={isEditMode ? "Edit Subject" : "Add Subject"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        centered
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="name"
            label="Subject Name"
            rules={[{ required: true, message: "Please input the subject name!" }]}
          >
            <Input placeholder="Enter subject name" />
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
        <p>Are you sure you want to delete the subject <strong>{subjectToDelete?.name}</strong>?</p>
        <p className="text-gray-500 text-sm mt-2">This action will soft delete the subject.</p>
      </Modal>
    </div>
  );
}
