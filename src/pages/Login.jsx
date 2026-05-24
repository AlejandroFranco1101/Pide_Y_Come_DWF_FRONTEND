import { useState } from "react";
import api from "../services/api";

export default function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const res = await api.post("/auth/login", {
        username,
        password,
      });

      setUser(res.data);
    } catch {
      alert("Credenciales incorrectas");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-96">
        <h2 className="text-xl font-bold mb-4 text-center">Login</h2>

        <input
          placeholder="Usuario"
          onChange={(e) => setUsername(e.target.value)}
          className="border p-2 w-full mb-3 rounded"
        />

        <input
          type="password"
          placeholder="Contraseña"
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 w-full mb-4 rounded"
        />

        <button
          onClick={login}
          className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600"
        >
          Entrar
        </button>
      </div>
    </div>
  );
}
