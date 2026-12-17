import { Button, Form, Input, Modal, Select } from "antd";

const { Option } = Select;

export default function CodeAssignmentModal({
  isVisible,
  onClose,
  professional,
  onSubmit,
  isLoadingAssignProf,
}) {
  const [form] = Form.useForm();

  // CodeAssignmentModal.jsx
  const handleFinish = async (values) => {
    const payload = {
      professional_id: professional._id,
      subject: values.subject,
      code: values.code,
    };
    try {
      await onSubmit(payload); // wait for the mutation to complete
      onClose();
      form.resetFields();
    } catch (error) {
      // The error is already handled inside onSubmit, but if you need extra logic:
      console.error("Assignment failed", error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={`Assign Code to ${professional?.name || "Professional"}`}
      open={isVisible}
      onCancel={handleCancel}
      footer={null}
      maskClosable={false}
    >
      <p className="mb-4 text-gray-600">
        Select subject & Enter a unique 6 digit code for{" "}
        <strong className="text-blue-600">{professional?.name}</strong>.
      </p>
      <Form
        form={form}
        name="code_assignment"
        onFinish={handleFinish}
        layout="vertical"
      >
        {/* New Select Field for Subject */}
        <Form.Item
          name="subject"
          label="Select Subject"
          rules={[{ required: true, message: "Please select a subject!" }]}
        >
          <Select
            placeholder="Select a subject for session"
            size="large"
            className="rounded-lg"
            allowClear
          >
            {/* Map professional.subjects to Select Options */}
            {professional?.subjects?.map((subject) => (
              <Option key={subject} value={subject}>
                {subject}
              </Option>
            ))}
          </Select>
        </Form.Item>
        {/* End of New Select Field */}

        <Form.Item
          name="code"
          label="Assignment Code"
          rules={[
            { required: true, message: "Please input the assignment code!" },
            {
              pattern: /^\d{4}$/,
              message: "Code must be 4 digits.",
            },
          ]}
        >
          <Input
            placeholder="e.g., 1234"
            maxLength={4}
            type="number"
            className="rounded-lg"
            size="large"
          />
        </Form.Item>
        <Form.Item className="mt-6 mb-0">
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            className="bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold w-full"
            loading={isLoadingAssignProf}
          >
            Submit Assignment
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
}
