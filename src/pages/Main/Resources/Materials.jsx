import { DeleteOutlined } from "@ant-design/icons";
import {
  Button,
  Empty,
  Form,
  Input,
  Modal,
  Segmented,
  Spin,
  Typography,
  Upload,
  message,
} from "antd";
import { useState } from "react";
import {
  FaArrowLeft,
  FaCloudUploadAlt,
  FaLink,
  FaPlus,
  FaTimesCircle,
} from "react-icons/fa";
import { useNavigate, useParams } from "react-router";
import { DeleteConfirmationModal } from "../../../components/DeleteConfirmationModal";
import {
  useCreateMaterialsMutation,
  useDeleteMaterialMutation,
  useGetAllMaterialsQuery,
} from "../../../redux/features/resourceApi/resourceApi";
import { ErrorSwal, SuccessSwal } from "../../../utils/allSwalFire";

const { Title } = Typography;

const ACCEPTED_FILE_TYPES = [
  // Documents
  ".pdf,.doc,.docx,.odt,.rtf,.txt",
  // Spreadsheets
  ".xls,.xlsx,.xlsm,.csv,.ods",
  // Presentations
  ".ppt,.pptx,.odp",
  // Images
  ".jpg,.jpeg,.png,.gif,.webp",
  // Audio
  ".mp3,.wav,.m4a,.ogg",
].join(",");

// The API rejects anything over 5MB (multer `limits.fileSize`).
const MAX_FILE_SIZE_MB = 5;

// The API only accepts these MIME types. Anything else has to be declared as
// one of them at upload time, otherwise multer's fileFilter rejects the
// request outright. The bytes and the file extension are kept intact, so the
// file still downloads correctly.
const API_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp3",
  "audio/m4a",
  "audio/mp4",
  "audio/x-m4a",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const FALLBACK_UPLOAD_MIME_TYPE = "application/msword";

// A material can only ever store a file, so a link is uploaded as a placeholder
// whose filename carries the URL. Hex keeps it readable after the API
// lowercases the filename, which would corrupt base64.
const LINK_MARKER = "lnk";
const MAX_LINK_LENGTH = 100;

const encodeLinkFileName = (url) => {
  const hex = Array.from(new TextEncoder().encode(url))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `${LINK_MARKER}-${hex}.png`;
};

const decodeLinkFromPath = (path) => {
  const match = path?.match(new RegExp(`-${LINK_MARKER}-([0-9a-f]+)\\.png$`, "i"));
  if (!match) return null;

  try {
    const bytes = Uint8Array.from(
      match[1].match(/../g).map((pair) => parseInt(pair, 16))
    );
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
};

const getMaterialLink = (item) => decodeLinkFromPath(item?.fileUrl?.url);

const getMaterialHref = (item) => {
  const link = getMaterialLink(item);
  if (link) return link;

  const path = item?.fileUrl?.url;
  if (!path) return null;

  return `${import.meta.env.VITE_IMAGE_URL}${path}`;
};

const getMaterialLabel = (item) => {
  if (getMaterialLink(item)) return "Link";

  const extension = item?.fileUrl?.url?.split(".").pop();

  return extension && extension.length <= 5 ? extension.toUpperCase() : "File";
};

// The client pastes links straight from the address bar, often without a scheme.
const normalizeLink = (value) => {
  const trimmed = value?.trim();
  if (!trimmed) return "";

  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function Materials() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [fileList, setFileList] = useState([]);
  const [materialType, setMaterialType] = useState("file");

  // --- NEW STATE FOR DELETE MODAL ---
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  const [materialToRemove, setMaterialToRemove] = useState(null);
  // ------------------------------------

  const {
    data,
    isLoading: isLoadingMaterials,
    refetch,
  } = useGetAllMaterialsQuery({
    page: 1,
    limit: 20,
    searchTerm: searchText,
    id: id,
  });

  const materialsData = data?.data || [];

  const [createMaterial, { isLoading: isCreatingMaterial }] =
    useCreateMaterialsMutation();

  const [deleteMaterial, { isLoading: isDeletingMaterial }] =
    useDeleteMaterialMutation(); // Destructure loading state

  const showModal = () => setIsModalVisible(true);

  const normFile = (e) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const handleFileChange = ({ fileList }) => {
    const latestFile = fileList.slice(-1);
    setFileList(latestFile);
    form.setFieldsValue({
      file: latestFile.length > 0 ? latestFile : undefined,
    });
  };

  const beforeUpload = (file) => {
    if (file.size / 1024 / 1024 > MAX_FILE_SIZE_MB) {
      message.error(
        `"${file.name}" is ${(file.size / 1024 / 1024).toFixed(
          1
        )} MB. The maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`
      );
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const handleTypeChange = (value) => {
    setMaterialType(value);
    setFileList([]);
    form.resetFields(["file", "link"]);
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setFileList([]);
    form.resetFields(["file"]);
  };

  const onFinish = async (values) => {
    const isLink = materialType === "link";
    const selectedFile = fileList[0]?.originFileObj;

    if (!isLink && !selectedFile) {
      message.error("Please select a file before submitting.");
      return;
    }

    let uploadFile;

    if (isLink) {
      const link = normalizeLink(values.link);
      uploadFile = new File([link], encodeLinkFileName(link), {
        type: "image/png",
      });
    } else if (API_ALLOWED_MIME_TYPES.includes(selectedFile.type)) {
      uploadFile = selectedFile;
    } else {
      uploadFile = new File([selectedFile], selectedFile.name, {
        type: FALLBACK_UPLOAD_MIME_TYPE,
      });
    }

    const formData = new FormData();

    formData.append("data", JSON.stringify({ title: values.titleName }));
    formData.append("file", uploadFile);

    try {
      await createMaterial({ id: id, data: formData }).unwrap();

      SuccessSwal({
        title: "Material Added Successfully",
        text: `"${values.titleName}" has been added.`,
      });

      form.resetFields();
      setFileList([]);
      setMaterialType("file");
      setIsModalVisible(false);

      refetch();
    } catch (error) {
      ErrorSwal({
        title: "Failed to add material",
        text: error?.data?.message || error?.message || "An error occurred",
      });
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setFileList([]);
    setMaterialType("file");
    setIsModalVisible(false);
  };

  // --- UPDATED DELETE HANDLERS ---
  const handleShowDeleteModal = (id, title) => {
    setMaterialToRemove({ _id: id, title });
    setIsRemoveModalVisible(true);
  };

  const closeRemoveModal = () => {
    setIsRemoveModalVisible(false);
    setMaterialToRemove(null);
  };

  const confirmDelete = async () => {
    if (!materialToRemove?._id) return;

    const materialId = materialToRemove._id;
    const materialTitle = materialToRemove.title;

    try {
      await deleteMaterial(materialId).unwrap(); // Execute the actual delete mutation

      SuccessSwal({
        title: "Deleted!",
        text: `Material "${materialTitle}" has been successfully deleted.`,
      });
      closeRemoveModal();
      refetch();
    } catch (error) {
      ErrorSwal({
        title: "Failed to delete material",
        text:
          error?.data?.message ||
          error.error ||
          "An error occurred during deletion",
      });
      closeRemoveModal();
    }
  };
  // -------------------------------

  const filteredMaterials = materialsData.filter((item) =>
    item.title.toLowerCase().includes(searchText.toLowerCase())
  );

  const dummyRequest = ({ onSuccess }) => {
    setTimeout(() => {
      onSuccess("ok");
    }, 0);
  };

  const fileName = fileList[0]?.name;

  return (
    <div className="flex justify-center p-2 md:p-4">
      <div className="w-full bg-white rounded-lg shadow-md p-6">
        {/* Header, Back Button, and Search Section */}
        <div className=" mb-6 space-y-4 md:space-y-0">
          <div className="flex items-center justify-between w-full">
            <div className=" flex items-center gap-2">
              <button
                className="cursor-pointer text-gray-700 hover:text-gray-900 transition"
                onClick={() => navigate(-1)}
              >
                <FaArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Materials</h1>
            </div>

            <button
              onClick={showModal}
              className="flex justify-center items-center gap-2 bg-primary/80 text-white px-4 py-2 rounded-full font-semibold cursor-pointer 
              transition duration-300 ease-in-out hover:scale-105"
            >
              <FaPlus />
              Add Material
            </button>
          </div>

          <div className="flex items-center justify-end mt-4 space-x-4 w-full ">
            <Input.Search
              placeholder="Search materials by title or chapter..."
              allowClear
              enterButton="Search"
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full max-w-sm sm:max-w-sm md:max-w-md"
            />
          </div>
        </div>

        {/* Materials List */}
        <div className="mt-6 border border-gray-200 rounded-lg overflow-hidden">
          <Spin spinning={isLoadingMaterials} tip="Loading Materials...">
            {filteredMaterials.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {filteredMaterials.map((item) => {
                  const href = getMaterialHref(item);
                  const isLink = Boolean(getMaterialLink(item));

                  return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors duration-150"
                  >
                    {/* Material Title Section */}
                    <div className="flex items-center gap-3 min-w-0 flex-grow">
                      <span className="flex-shrink-0 inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600">
                        {isLink && <FaLink size={10} />}
                        {getMaterialLabel(item)}
                      </span>
                      <span className="text-lg font-medium text-gray-800 truncate">
                        {item.title}
                      </span>
                    </div>

                    {/* Buttons Section */}
                    <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                      <Button
                        type="default"
                        href={href || undefined}
                        disabled={!href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-all duration-200"
                      >
                        {isLink ? "Open Link" : "View File"}
                      </Button>
                      <Button
                        type="default"
                        icon={<DeleteOutlined />}
                        danger
                        onClick={() =>
                          handleShowDeleteModal(item._id, item.title)
                        }
                        className="hover:!bg-red-500 hover:!text-white transition-all duration-200"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <Empty
                description={
                  searchText
                    ? "No materials found matching your search."
                    : "No materials found. Please add materials!"
                }
                className="py-12"
              />
            )}
          </Spin>
        </div>

        {/* Add Material Modal */}
        <Modal
          title={
            <div className="flex justify-between items-center pr-1">
              <Title level={5} className="!mb-0">
                Add Material
              </Title>
            </div>
          }
          centered
          open={isModalVisible}
          onCancel={handleCancel}
          footer={null}
          width={440}
        >
          <Form
            form={form}
            name="add_material_form"
            onFinish={onFinish}
            layout="vertical"
            className="p-2"
          >
            {/* File vs. Link Switch */}
            <Segmented
              block
              value={materialType}
              onChange={handleTypeChange}
              className="mb-4"
              options={[
                { label: "Upload a file", value: "file" },
                { label: "Add a link", value: "link" },
              ]}
            />

            {/* Title Name Input */}
            <Form.Item
              name="titleName"
              rules={[
                {
                  required: true,
                  message: "Please input the material title/name!",
                },
              ]}
              className="mb-4 [&_.ant-form-item-control-input-content]:mt-0"
              label={null}
            >
              <Input
                placeholder="Title Name"
                className="rounded-lg border border-gray-300 py-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </Form.Item>

            {/* Add Link Section */}
            {materialType === "link" && (
              <>
                <Title level={5} className="!mb-2 !text-sm !font-medium">
                  Web address (website, YouTube, shared document, etc.)
                </Title>
                <Form.Item
                  name="link"
                  rules={[
                    { required: true, message: "Please enter a link!" },
                    {
                      validator: (_, value) => {
                        const link = normalizeLink(value);
                        if (!link) return Promise.resolve();

                        try {
                          new URL(link);
                        } catch {
                          return Promise.reject(
                            new Error("Please enter a valid link.")
                          );
                        }

                        if (link.length > MAX_LINK_LENGTH) {
                          return Promise.reject(
                            new Error(
                              `This link is too long (${link.length} characters, maximum ${MAX_LINK_LENGTH}). Please shorten it first.`
                            )
                          );
                        }

                        return Promise.resolve();
                      },
                    },
                  ]}
                  className="mb-6"
                >
                  <Input
                    placeholder="https://www.youtube.com/watch?v=..."
                    prefix={<FaLink size={12} className="text-gray-400" />}
                    className="rounded-lg border border-gray-300 py-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </Form.Item>
              </>
            )}

            {/* Attach File Section */}
            <div className={materialType === "link" ? "hidden" : undefined}>
              <Title level={5} className="!mb-2 !text-sm !font-medium">
                Attach file
              </Title>
              <p className="mb-2 text-xs text-gray-500">
                Word, Excel, PowerPoint, PDF, images and audio are all accepted
                (up to {MAX_FILE_SIZE_MB} MB).
              </p>
            <Form.Item
              name="file"
              valuePropName="fileList"
              getValueFromEvent={normFile}
              rules={[
                {
                  required: materialType === "file",
                  message: "Please attach a file!",
                },
              ]}
              className="mb-6"
            >
              {fileName ? (
                <div className="flex justify-between items-center w-full py-2 px-4 rounded-lg shadow-sm border border-gray-300 bg-gray-50">
                  <span className="truncate text-sm font-medium">
                    {fileName}
                  </span>
                  <Button
                    type="text"
                    icon={<FaTimesCircle size={14} className="text-red-500" />}
                    onClick={handleRemoveFile}
                    className="ml-2 p-0 h-auto"
                  />
                </div>
              ) : (
                <Upload
                  customRequest={dummyRequest}
                  maxCount={1}
                  fileList={fileList}
                  onChange={handleFileChange}
                  beforeUpload={beforeUpload}
                  showUploadList={false}
                  accept={ACCEPTED_FILE_TYPES}
                >
                  <Button
                    className="flex justify-center items-center w-full py-6 rounded-lg shadow-sm border border-gray-300 bg-gray-50 hover:bg-gray-100 transition-all duration-200"
                    icon={<FaCloudUploadAlt size={20} className="mr-2" />}
                  >
                    Select File
                  </Button>
                </Upload>
              )}
            </Form.Item>
            </div>

            {/* Submit Button */}
            <Form.Item className="mt-4">
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isCreatingMaterial}
                className="rounded-lg py-2 h-auto text-base font-semibold"
                style={{ backgroundColor: "#4f46e5", borderColor: "#4f46e5" }}
              >
                Submit
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        {/* The separate Delete Confirmation Modal */}
        {materialToRemove && (
          <DeleteConfirmationModal
            isVisible={isRemoveModalVisible}
            onClose={closeRemoveModal}
            material={materialToRemove}
            onConfirm={confirmDelete}
            isDeleting={isDeletingMaterial}
          />
        )}
      </div>
    </div>
  );
}
