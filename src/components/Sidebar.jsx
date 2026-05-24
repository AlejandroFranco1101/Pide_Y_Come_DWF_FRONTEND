export default function Sidebar({ user }) {
  return (
    <aside className="w-64 bg-orange-500 text-white flex flex-col p-5">
      <h1 className="text-2xl font-bold mb-10">PIDEYCOME</h1>

      <nav className="flex flex-col gap-4">
        {user.rol === "MESERO" && <span>Mesero</span>}
        {user.rol === "COCINA" && <span>Cocina</span>}
        {user.rol === "CAJERA" && <span>Caja</span>}
        {user.rol === "ADMIN" && <span>Admin</span>}
      </nav>
    </aside>
  );
}
