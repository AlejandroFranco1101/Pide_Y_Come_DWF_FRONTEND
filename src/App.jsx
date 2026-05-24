import { useState, useEffect } from "react";
import MainLayout from "./layout/MainLayout";
import Mesero from "./pages/Mesero";
import Cocina from "./pages/Cocina";
import Caja from "./pages/Caja";
import Login from "./pages/Login";
import Admin from "./pages/Admin";


function App() {
  const [user, setUser] = useState(null);

  // ✅ cargar sesión guardada
  useEffect(() => {
    const userGuardado = localStorage.getItem("user");

    if (userGuardado) {
      setUser(JSON.parse(userGuardado));
    }
  }, []);

  // ✅ guardar sesión
  const guardarUsuario = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  // ✅ logout limpio
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) return <Login setUser={guardarUsuario} />;

  const renderVista = () => {
    switch (user.rol) {
      case "MESERO":
        return <Mesero />;
      case "COCINA":
        return <Cocina />;
      case "CAJERA":
        return <Caja />;
      case "ADMIN":
        return <Admin />;
      default:
        return <Mesero />;
    }
  };

  return (
    <MainLayout user={user} setUser={logout}>
      {renderVista()}
    </MainLayout>
  );
}

export default App;
