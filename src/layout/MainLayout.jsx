import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function MainLayout({ children, user, setUser }) {
  return (
    <div className="flex h-screen">
      <Sidebar user={user} />

      <div className="flex-1 flex flex-col bg-gray-100">
        <Header user={user} setUser={setUser} />

        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
