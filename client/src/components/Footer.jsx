export default function Footer({ showVersion = true }) {
  return (
    <div className="fixed bottom-0 right-0 p-4 flex items-center gap-2">
      {showVersion && (
        <span className="text-xs text-gray-400 bg-white/80 px-2 py-1 rounded">
          v1.0
        </span>
      )}
      <span className="text-xs text-gray-500 font-medium bg-white/80 px-3 py-1.5 rounded-lg shadow-sm">
        Developed by <span className="text-blue-600 font-semibold">Md Shahid Alam</span>
      </span>
    </div>
  );
}
