export default function Header({ user, setUser }) {
  return (
    <header className="bg-white shadow p-4 flex justify-between items-center">
      <h2 className="text-lg font-semibold">Dashboard</h2>

      <div className="flex items-center gap-3">
        <span className="text-gray-600">
          {user?.username} ({user?.rol})
        </span>

        <button
          onClick={() => setUser(null)}
          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
        >
          Salir
        </button>

        <div className="w-8 h-8 rounded-full bg-orange-500"></div>
      </div>
    </header>
  );
}


