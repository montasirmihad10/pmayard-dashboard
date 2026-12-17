import { Button, Form, Spin } from "antd";
import { useRef } from "react";
import { useNavigate } from "react-router";
import CustomEditor from "../../components/CustomEditor";
import PageHeading from "../../components/PageHeading";
import {
  useGetTermsQuery,
  useUpdateTermsMutation,
} from "../../redux/features/setting/settingApi";
import { ErrorSwal, SuccessSwal } from "../../utils/allSwalFire";
import { prepareHtmlForBackend } from "../../utils/htmlForBackend";

const EditTermsConditions = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const editorRef = useRef(null);

  const { data, isLoading: isFetching } = useGetTermsQuery({});
  const [updateTerms, { isLoading }] = useUpdateTermsMutation();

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
        text: "Terms content is required",
      });
      return;
    }

    try {
      await updateTerms({ data: payload }).unwrap();
      SuccessSwal({
        title: "Success",
        text: "Terms & Conditions updated successfully",
      });
      navigate(`/settings/terms`);
    } catch (error) {
      console.error("[EditTerms] API error:", error);
      ErrorSwal({
        title: "Error",
        text: error?.data?.message || "Failed to update Terms & Conditions",
      });
    }
  };

  return (
    <div className="space-y-5">
      <PageHeading
        title={"Edit Terms & Conditions"}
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
              key={description ? "terms-loaded" : "terms-empty"}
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

export default EditTermsConditions;
