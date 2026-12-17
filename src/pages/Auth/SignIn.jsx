import { Button, Form, Input } from "antd";
import { FaKey } from "react-icons/fa6";
import { MdOutlineAlternateEmail } from "react-icons/md";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { useLoginMutation } from "../../redux/features/auth/authApi";
import { setLogin } from "../../redux/slices/authSlice";
import { ErrorSwal, SuccessSwal } from "../../utils/allSwalFire";
import { getFCMToken } from "../../utils/firebase";

const SignIn = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [mutation, { isLoading }] = useLoginMutation();

  const onFinish = async (values) => {
    try {
      const fcmToken = await getFCMToken();
      const loginPayload = { ...values, fcmToken };

      const response = await mutation(loginPayload).unwrap();

      localStorage.setItem("token", response?.data?.accessToken);

      dispatch(
        setLogin({
          user: { ...response?.data, _id: response?.data?._id },
          token: response?.data?.accessToken,
        })
      );

      SuccessSwal({
        title: "Login Successful!",
        text: response?.data?.message || response?.message || "  ",
      });

      navigate("/");
    } catch (error) {
      console.error("[SignIn] Login failed:", error);
      ErrorSwal({
        title: "Login Failed!",
        text:
          error?.data?.message || error?.message || "Something went wrong!!",
      });
    }
  };

  return (
    <div className="flex flex-col justify-center w-full">
      <h3 className="text-2xl xl:text-3xl mb-1 font-bold text-gray-900 tracking-tight">
        Sign In
      </h3>
      <p className="text-sm text-gray-500 mb-7">Welcome back! Please enter your credentials.</p>

      <Form
        form={form}
        name={"normal_login"}
        layout="vertical"
        initialValues={{ remember: true }}
        onFinish={onFinish}
        requiredMark={false}
        className="w-full"
      >
        <Form.Item
          label={<span className="text-gray-700 font-medium text-sm">Email</span>}
          name="email"
          rules={[
            { type: "email", message: "Input a valid email!" },
            { required: true, message: "Email is required!" },
          ]}
        >
          <Input
            size="large"
            placeholder="Enter your email"
            prefix={<MdOutlineAlternateEmail className="w-4 mr-0.5 text-gray-400" />}
            className="rounded-lg"
          />
        </Form.Item>

        <Form.Item
          label={<span className="text-gray-700 font-medium text-sm">Password</span>}
          name="password"
          rules={[
            { required: true, message: "Password is required!" },
            { min: 6, message: "Password must be at least 6 characters long!" },
          ]}
          hasFeedback
        >
          <Input.Password
            size="large"
            placeholder="••••••••••"
            prefix={<FaKey className="w-4 mr-0.5 text-gray-400" />}
            className="rounded-lg"
          />
        </Form.Item>

        <div className="flex justify-end mb-4">
          <p
            onClick={() => navigate(`/auth/forgot-password`)}
            className="text-sm hover:text-primary text-gray-500 transition-colors underline underline-offset-2 cursor-pointer"
          >
            Forgot password?
          </p>
        </div>

        <div className="w-full">
          <Button
            loading={isLoading}
            type="primary"
            size="large"
            htmlType="submit"
            className="w-full rounded-lg font-semibold"
          >
            Sign In
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default SignIn;
