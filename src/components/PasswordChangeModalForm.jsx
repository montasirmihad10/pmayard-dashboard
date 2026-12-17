import { Button, Form, Input, Modal } from "antd";
import { LiaArrowLeftSolid } from "react-icons/lia";
import { MdLockOutline } from "react-icons/md";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { useChangePasswordMutation } from "../redux/features/auth/authApi";
import { logout } from "../redux/slices/authSlice";
import baseApi from "../redux/api/baseApi";
import { ErrorSwal, SuccessSwal } from "../utils/allSwalFire";

const PasswordChangeModalForm = ({ isModalOpen, setIsModalOpen }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [channgePassword, { isLoading }] = useChangePasswordMutation();

  const handleChangePassword = async (values) => {
    const payload = {
      currentPassword: values?.currentPassword,
      newPassword: values?.newPassword,
    };
    try {
      const response = await channgePassword(payload).unwrap();

      SuccessSwal({
        title: "",
        text:
          response?.message ||
          response?.data?.message ||
          "Password Changed Successfully",
      });
      setIsModalOpen(false);
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      localStorage.removeItem("token");
      sessionStorage.clear();
      navigate("/auth/sign-in");
    } catch (error) {
      ErrorSwal({
        title: "",
        text: error?.data?.message || error?.message || "Something went wrong!",
      });
    }
  };
  return (
    <Modal
      title={null}
      open={isModalOpen}
      closeIcon={null}
      onOk={() => setIsModalOpen(false)}
      onCancel={() => setIsModalOpen(false)}
      footer={null}
      centered
      className="p-0 rounded-2xl overflow-hidden [&_.ant-modal-content]:!p-0 [&_.ant-modal-content]:!rounded-2xl"
    >
      <div className="bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setIsModalOpen(false)}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
          >
            <LiaArrowLeftSolid size={22} />
          </button>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Change Password
          </h2>
        </div>

        <Form layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            label={<span className="text-sm font-medium text-gray-700">Current Password</span>}
            name="currentPassword"
            rules={[
              {
                required: true,
                message: "Please enter your current password",
              },
            ]}
          >
            <Input.Password
              size="large"
              placeholder="••••••••••"
              prefix={<MdLockOutline className="w-5 text-gray-400 mr-1" />}
              className="rounded-lg"
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-sm font-medium text-gray-700">New Password</span>}
            name="newPassword"
            rules={[
              {
                required: true,
                message: "Please enter a new password",
              },
              {
                min: 6,
                message: "Password must be at least 6 characters",
              },
            ]}
          >
            <Input.Password
              size="large"
              placeholder="••••••••••"
              prefix={<MdLockOutline className="w-5 text-gray-400 mr-1" />}
              className="rounded-lg"
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-sm font-medium text-gray-700">Confirm Password</span>}
            name="confirmPassword"
            dependencies={["newPassword"]}
            rules={[
              {
                required: true,
                message: "Please confirm your password",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password
              size="large"
              placeholder="••••••••••"
              prefix={<MdLockOutline className="w-5 text-gray-400 mr-1" />}
              className="rounded-lg"
            />
          </Form.Item>

          <div className="mt-8 flex justify-end gap-3">
            <Button
              size="large"
              onClick={() => setIsModalOpen(false)}
              className="rounded-lg font-medium"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              loading={isLoading}
              className="rounded-lg font-semibold"
            >
              Update Password
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default PasswordChangeModalForm;
