import { Button, Form } from "antd";
import { useState } from "react";
import OTPInput from "react-otp-input";
import { useNavigate, useParams } from "react-router";
import Swal from "sweetalert2";
import { useVerifyEmailMutation } from "../../redux/features/auth/authApi";
import { ErrorSwal, SuccessSwal } from "../../utils/allSwalFire";

const VerifyEmail = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const { email } = useParams();

  const [mutation, { isLoading }] = useVerifyEmailMutation();
  const [otp, setOtp] = useState("");

  const onFinish = async () => {
    if (!/^\d{6}$/.test(otp)) {
      return Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Please enter a valid 6-digit OTP.",
      });
    }

    try {
      const payload = {
        email,
        otp,
      };
      const response = await mutation(payload).unwrap();
      localStorage.setItem("token", response?.data?.accessToken);

      SuccessSwal({ title: "Success", text: response.message || "Success" });
      navigate(`/auth/reset-password/${response?.data?.email || email}`);
    } catch (error) {
      ErrorSwal({
        title: "Verification Failed!",
        text:
          error?.data?.message || error?.message || "Something went wrong!!",
      });
    }
  };

  const handleResend = async () => {
    // resend logic
  };

  return (
    <div className="w-full">
      <div className="text-center space-y-2 sm:space-y-3 pb-4">
        <h3 className="text-2xl xl:text-3xl font-bold text-gray-900 tracking-tight">
          Email Verification
        </h3>
        <p className="text-sm text-gray-500 px-2 leading-relaxed">
          A verification email has been sent to{" "}
          <span className="font-semibold text-gray-900">{email || "your email"}</span>.
          Please verify your email address to verify your account.
        </p>
      </div>

      <Form
        form={form}
        name="normal_verify_email"
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        className="w-full text-center"
      >
        <Form.Item className="mb-6">
          <div className="py-2 flex justify-center w-full">
            <OTPInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              inputType="tel"
              shouldAutoFocus={true}
              skipDefaultStyles={true}
              containerStyle="flex items-center justify-center gap-2 sm:gap-3 w-full"
              renderInput={(props) => (
                <input
                  {...props}
                  className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 aspect-square text-center text-lg sm:text-xl font-semibold border border-gray-300 hover:border-blue-600 focus:border-blue-600 outline-none rounded-full transition-all focus:ring-2 focus:ring-blue-600/20 bg-white text-gray-800"
                />
              )}
            />
          </div>
        </Form.Item>

        <div className="w-full flex justify-center">
          <Button
            loading={isLoading}
            type="primary"
            size="large"
            htmlType="submit"
            className="w-full rounded-lg font-semibold"
          >
            Verify Account
          </Button>
        </div>
      </Form>

      <p className="text-sm text-gray-500 text-center mt-5">
        Didn’t receive any code?{" "}
        <Button
          onClick={handleResend}
          type="link"
          size="small"
          className="p-0 font-medium text-blue-600"
        >
          Resend
        </Button>
      </p>
    </div>
  );
};

export default VerifyEmail;
