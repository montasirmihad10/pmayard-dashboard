const PageHeader = ({ title }) => {
  return (
    <div className="flex justify-between items-center px-1 py-2 mb-1">
      <h3 className="font-bold text-gray-900 text-xl md:text-2xl tracking-tight">
        {title}
      </h3>
      <div />
    </div>
  );
};

export default PageHeader;
