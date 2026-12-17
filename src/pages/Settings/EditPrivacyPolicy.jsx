import { Button, Form, Spin } from "antd";
import { useRef } from "react";
import { useNavigate } from "react-router";
import CustomEditor from "../../components/CustomEditor";
import PageHeading from "../../components/PageHeading";
import {
  useGetPrivacyQuery,
  useUpdatePrivacyMutation,
} from "../../redux/features/setting/settingApi";
import { ErrorSwal, SuccessSwal } from "../../utils/allSwalFire";
import { prepareHtmlForBackend } from "../../utils/htmlForBackend";

const EditPrivacyPolicy = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const editorRef = useRef(null);

  const { data, isLoading: isFetching } = useGetPrivacyQuery({});
  const [updatePrivacy, { isLoading }] = useUpdatePrivacyMutation();

  const description = data?.data?.description || "";

  const onFinish = async () => {
    const rawHtml =
      editorRef.current && typeof editorRef.current.getContent === "function"
        ? editorRef.current.getContent({ format: "html" })
        : "";
    const html = prepareHtmlForBackend(rawHtml);

    const payload = { description: html };

    if (!html || !html.replace(/<[^>]*>/g, "").trim()) {
      ErrorSwal({
        title: "Error",
        text: "Privacy Policy content is required",
      });
      return;
    }

    try {
      // Privacy mutation takes the body directly (unlike About/Terms).
      await updatePrivacy(payload).unwrap();
      SuccessSwal({
        title: "Success",
        text: "Privacy Policy updated successfully",
      });
      navigate(`/settings/privacy`);
    } catch (error) {
      console.error("[EditPrivacy] API error:", error);
      ErrorSwal({
        title: "Error",
        text: error?.data?.message || "Failed to update Privacy Policy",
      });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeading
        title={"Edit Privacy Policy"}
        disbaledBackBtn={false}
        backPath={-1}
      />

      {isFetching ? (
        <div className="h-[50vh] flex justify-center items-center">
          <Spin size="large" />
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          className="w-full"
        >
          <div className="min-h-[calc(100vh-220px)] flex flex-col justify-between">
            <CustomEditor
              key={description ? "privacy-loaded" : "privacy-empty"}
              ref={editorRef}
              defaultValue={description}
              init={{ statusbar: true }}
            />

            <div className="flex justify-end pt-10">
              <Button
                loading={isLoading}
                size="large"
                htmlType="submit"
                type="primary"
                className="w-full max-w-[250px]"
              >
                Save
              </Button>
            </div>
          </div>
        </Form>
      )}
    </div>
  );
};

export default EditPrivacyPolicy;
