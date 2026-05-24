
import { useEffect, useState } from "react";
import api from "../services/api";
import PageScreen from "../components/PageScreen";

export default function Admin() {
  const [productos, setProductos] = useState([]);
  const [data, setData] = useState({});

  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [categoria, setCategoria] = useState(""); // ✅ NUEVO

  const [editando, setEditando] = useState(null);

  useEffect(() => {
    obtenerProductos();
    obtenerReporte();
  }, []);

  // ✅ PRODUCTOS
  const obtenerProductos = async () => {
    const res = await api.get("/products");
    setProductos(res.data);
  };

  const guardarProducto = async () => {
    if (!nombre || !precio || !stock || !categoria) return;

    const data = {
      nombre,
      precio: parseFloat(precio),
      stock: parseInt(stock),
      categoria // ✅ CLAVE
    };

    if (editando) {
      await api.put(`/products/${editando.id}`, data);
    } else {
      await api.post("/products", data);
    }

    limpiar();
    obtenerProductos();
  };

  const editar = (p) => {
    setEditando(p);
    setNombre(p.nombre);
    setPrecio(p.precio);
    setStock(p.stock);
    setCategoria(p.categoria || ""); // ✅ CLAVE
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar producto?")) return;

    try {
      await api.delete(`/products/${id}`);
      obtenerProductos();
    } catch (err) {
      alert("No se puede eliminar (puede estar en uso)");
    }
  };

  const limpiar = () => {
    setNombre("");
    setPrecio("");
    setStock("");
    setCategoria(""); // ✅ CLAVE
    setEditando(null);
  };

  // ✅ REPORTE
  const obtenerReporte = async () => {
    const res = await api.get("/orders/reporte");
    setData(res.data);
  };

  return (
    <PageScreen
      title="Panel Administrador"
      subtitle="Gestiona productos y reportes"
    >

      {/* REPORTES */}
      <div className="grid grid-cols-3 gap-6 mb-8">

        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Total Vendido</h2>
          <p className="text-2xl font-bold text-green-600">
            ${data.totalVentas?.toFixed(2)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Órdenes</h2>
          <p className="text-2xl font-bold">
            {data.totalOrdenes}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Promedio</h2>
          <p className="text-2xl font-bold text-blue-600">
            ${data.promedio?.toFixed(2)}
          </p>
        </div>

      </div>

      {/* FORM PRODUCTOS */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <h2 className="font-bold mb-2">
          {editando ? "Editar Producto" : "Nuevo Producto"}
        </h2>

        <input
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="border p-2 mr-2 rounded"
        />

        <input
          placeholder="Precio"
          type="number"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          className="border p-2 mr-2 rounded"
        />

        <input
          placeholder="Stock"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="border p-2 mr-2 rounded"
        />

        {/* ✅ SELECT CATEGORÍA */}
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="border p-2 mr-2 rounded"
        >
          <option value="">Categoría</option>
          <option value="COMIDA">Comida</option>
          <option value="BEBIDA">Bebida</option>
          <option value="POSTRE">Postre</option>
        </select>

        <button
          onClick={guardarProducto}
          className="bg-orange-500 text-white px-4 py-2 rounded"
        >
          {editando ? "Actualizar" : "Crear"}
        </button>

        {editando && (
          <button
            onClick={limpiar}
            className="ml-2 bg-gray-400 text-white px-4 py-2 rounded"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* LISTA PRODUCTOS */}
      <div className="grid grid-cols-3 gap-4">
        {productos.map(p => (
          <div key={p.id} className="bg-white p-4 shadow rounded-xl">

            <h3 className="font-bold">{p.nombre}</h3>
            <p>${p.precio}</p>
            <p className="text-sm text-gray-500">
              Stock: {p.stock}
            </p>

            {/* ✅ MOSTRAR CATEGORÍA */}
            <p className="text-xs text-gray-400">
              {p.categoria}
            </p>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => editar(p)}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                Editar
              </button>

              <button
                onClick={() => eliminar(p.id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Eliminar
              </button>
            </div>

          </div>
        ))}
      </div>
    </PageScreen>
  );
}
