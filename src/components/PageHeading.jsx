import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router";

const PageHeading = ({ title, backPath, disbaledBackBtn }) => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2 mb-1">
      {!disbaledBackBtn && (
        <button
          className="outline-none p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 hover:text-gray-900"
          onClick={() => navigate(backPath || "/")}
          aria-label="Go back"
        >
          <FaArrowLeftLong size={18} />
        </button>
      )}
      {!!title && (
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
          {title}
        </h1>
      )}
    </div>
  );
};

export default PageHeading;
