export default function PageScreen({ title, subtitle, extra, children, className = "" }) {
  return (
    <div className={`p-6 bg-gray-100 min-h-screen ${className}`}>
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {extra && (
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm text-sm text-gray-600">
            {extra}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
