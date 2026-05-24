
import { useEffect, useState } from "react";
import api from "../services/api";
import OrdenesMesero from "./OrdenesMesero";
import MesasEnUso from "./MesasEnUso";
import PageScreen from "../components/PageScreen";

export default function Mesero() {
  const [productos, setProductos] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [mesa, setMesa] = useState("");
  const [cliente, setCliente] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [tipoOrden, setTipoOrden] = useState("LOCAL");
  const [vista, setVista] = useState("menu");
  const [ordenActiva, setOrdenActiva] = useState(null);

  useEffect(() => {
    obtenerProductos();
    obtenerOrdenes();
  }, []);

  const obtenerProductos = async () => {
    const res = await api.get("/products");
    setProductos(res.data);
  };

  const obtenerOrdenes = async () => {
    const res = await api.get("/orders");
    setOrdenes(res.data);
  };

  const agregarAlCarrito = (producto) => {
    setError("");
    if (!producto.id) {
      console.error("❌ Producto sin ID:", producto);
      return;
    }

    const existe = carrito.find(p => p.id === producto.id);

    if (existe) {
      setCarrito(carrito.map(p =>
        p.id === producto.id
          ? { ...p, cantidad: p.cantidad + 1 }
          : p
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  const disminuirCantidad = (id) => {
    setCarrito(carrito
      .map(p => p.id === id ? { ...p, cantidad: p.cantidad - 1 } : p)
      .filter(p => p.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(p => p.id !== id));
  };

  const calcularTotal = () => {
    return carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  };

  

  // ✅ ✅ ✅ FUNCIÓN CONTROLADA (SIN DATOS CORRUPTOS)
  const crearOrden = async () => {

    
if (carrito.length === 0) {
  setError("El carrito no puede estar vacío");
  return;
}

    
if (tipoOrden === "LOCAL" && !mesa && !ordenActiva) {
  setError("Debe seleccionar una mesa");
  return;
}

    if (cargando) return;
    
    if (!ordenActiva) {

      const nombreValido = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

      if (!cliente || cliente.trim() === "") {
        setError("El nombre del cliente es obligatorio");
        return;
      }

      if (!nombreValido.test(cliente)) {
        setError("El cliente solo debe contener letras");
        return;
      }
    }
    setCargando(true);
    setError("");
    
    try {

      console.log("🔍 CARRITO:", carrito);

      // ✅ FILTRAR PRODUCTOS INVALIDOS
      const items = carrito
        .filter(p => p.id !== undefined && p.id !== null)
        .map(p => ({
          productoId: p.id,
          cantidad: p.cantidad
        }));

      if (items.length === 0) {
        throw new Error("No hay productos válidos");
      }

      // ✅ EDITAR
      if (ordenActiva) {

        await api.put(`/orders/${ordenActiva.id}/actualizar-items`, {
          items
        });

      }

      // ✅ LOCAL
      else if (tipoOrden === "LOCAL") {

        const existente = ordenes.find(
          o =>
            String(o.mesa) === String(mesa) &&
            o.tipo === "LOCAL" &&
            o.estado !== "COBRADA"
        );

        if (existente) {

          await api.put(`/orders/${existente.id}/actualizar-items`, {
            items
          });

        } else {

          await api.post("/orders", {
            mesa,
            cliente,
            tipo: "LOCAL",
            items
          });

        }

      }

      // ✅ LLEVAR
      else {

        await api.post("/orders", {
          mesa: "N/A",
          cliente,
          tipo: "LLEVAR",
          items
        });

      }

      // ✅ LIMPIEZA
      setCarrito([]);
      setMesa("");
      setCliente("");
      setOrdenActiva(null);

      await obtenerOrdenes();

    } catch (err) {
      console.error("🔥 ERROR REAL:", err);
      setError(err.response?.data?.message || err.message || "Error en la orden");
    }

    setCargando(false);
  };

  const abrirMesa = (orden) => {
    setVista("menu");
    setOrdenActiva(orden);
    setMesa(orden.mesa);
    setCliente(orden.cliente);

    const items = orden.items.map(i => ({
      id: i.producto?.id ?? i.productoId,
      nombre: i.producto?.nombre || "Producto",
      precio: i.producto?.precio || 0,
      cantidad: i.cantidad
    }));

    setCarrito(items);
  };

  return (
    <PageScreen
      title="Mesero"
      subtitle="Toma órdenes y atiende mesas"
      extra={new Date().toLocaleString()}
    >

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setVista("menu")}
          className={`px-4 py-2 rounded-2xl font-semibold transition ${vista === "menu" ? "bg-orange-500 text-white" : "bg-white text-gray-700 shadow"}`}
        >
          Menú
        </button>

        <button
          onClick={() => setVista("ordenes")}
          className={`px-4 py-2 rounded-2xl font-semibold transition ${vista === "ordenes" ? "bg-blue-500 text-white" : "bg-white text-gray-700 shadow"}`}
        >
          Para llevar
        </button>

        <button
          onClick={() => setVista("mesas")}
          className={`px-4 py-2 rounded-2xl font-semibold transition ${vista === "mesas" ? "bg-purple-500 text-white" : "bg-white text-gray-700 shadow"}`}
        >
          Mesas
        </button>
      </div>

      {vista === "menu" && (
        <div className="flex flex-col gap-6 xl:flex-row">

          <div className="w-full xl:w-3/4 space-y-6">
            <h1 className="text-2xl font-bold mb-4">Menú</h1>

            {ordenActiva && (
              <div className="bg-yellow-100 p-4 rounded-3xl text-center text-sm font-semibold mb-2">
                Editando Mesa {mesa} - {cliente}
              </div>
            )}

            <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-6 mb-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm text-gray-500">Seleccione mesa y cliente</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto] w-full sm:w-auto">
                  <select
                    value={mesa}
                    onChange={(e) => {
                      setMesa(e.target.value);
                      setError("");
                    }}
                    disabled={ordenActiva !== null || tipoOrden === "LLEVAR"}
                    className="border p-3 rounded-2xl w-full sm:w-auto disabled:bg-gray-100"
                  >
                    <option value="">Mostrador</option>
                    {[...Array(20)].map((_, i) => {
                      const numero = i + 1;
                      const ocupada = ordenes.some(
                        o =>
                          String(o.mesa) === String(numero) &&
                          o.tipo === "LOCAL" &&
                          o.estado !== "COBRADA"
                      );

                      return (
                        <option key={numero} value={numero} disabled={ocupada}>
                          Mesa {numero} {ocupada ? "(Ocupada)" : ""}
                        </option>
                      );
                    })}
                  </select>

                  <input
                    placeholder="Cliente"
                    value={cliente}
                    onChange={(e) => {
                      setCliente(e.target.value);
                      setError("");
                    }}
                    disabled={ordenActiva !== null}
                    className="border p-3 rounded-2xl w-full sm:w-72 disabled:bg-gray-100"
                  />
                </div>
              </div>
            </div>

            {["COMIDA", "BEBIDA", "POSTRE"].map(cat => (
              <div key={cat}>
                <h2 className="text-xl mt-4">
                  {cat === "COMIDA" && "🍔 Comida"}
                  {cat === "BEBIDA" && "🥤 Bebidas"}
                  {cat === "POSTRE" && "🍰 Postres"}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {productos.filter(p => p.categoria === cat).map(p => (
                    <div key={p.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-200 text-center flex flex-col justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{p.nombre}</h3>
                        <p className="text-sm text-gray-500 mt-1">${p.precio}</p>
                      </div>
                      <button
                        onClick={() => agregarAlCarrito(p)}
                        className="bg-orange-500 text-white px-4 py-2 rounded-2xl mt-4 hover:bg-orange-600 transition"
                      >
                        Agregar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="w-full xl:w-1/4 bg-white p-6 rounded-3xl shadow-lg border border-gray-200">
            <h2 className="text-xl font-semibold mb-4">Carrito</h2>

            <div className="space-y-4">
              {carrito.map(p => (
                <div key={p.id} className="rounded-3xl border border-gray-200 p-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <p className="font-semibold">{p.nombre}</p>
                      <p className="text-sm text-gray-500">${p.precio}</p>
                    </div>
                    <div className="text-sm text-gray-600">${(p.precio * p.cantidad).toFixed(2)}</div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => disminuirCantidad(p.id)}
                        className="bg-gray-200 px-2 py-1 rounded-xl"
                      >
                        -
                      </button>
                      <span className="font-semibold">{p.cantidad}</span>
                      <button
                        onClick={() => agregarAlCarrito(p)}
                        className="bg-gray-200 px-2 py-1 rounded-xl"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => eliminarDelCarrito(p.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded-xl"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              {error && (
  <div className="bg-red-100 text-red-700 p-2 mb-2 rounded text-sm">
    {error}
  </div>
)}


            <div className="bg-gray-100 rounded-3xl p-4 mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Total</span>
                <span>${calcularTotal().toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-4 mt-4">
              <select
                value={tipoOrden}
                onChange={(e) => {
                  const tipo = e.target.value;
                  setTipoOrden(tipo);
                  setError("");

                  if (tipo === "LLEVAR") {
                    setMesa("");
                  }
                }}
                className="w-full border rounded-2xl p-3"
              >
                <option value="LOCAL">Comer aquí</option>
                <option value="LLEVAR">Para llevar</option>
              </select>

              <button
                onClick={crearOrden}
                className="bg-green-500 text-white w-full py-3 rounded-3xl font-semibold hover:bg-green-600 transition"
              >
                {ordenActiva ? "Guardar Cambios" : "Crear Orden"}
              </button>
            </div>
          </div>

          </div>

        </div>
      )}

      {vista === "ordenes" && <OrdenesMesero onAbrirOrden={abrirMesa} />}
      {vista === "mesas" && (
        <MesasEnUso
          ordenes={ordenes}
          onAbrirMesa={abrirMesa}
          refrescarOrdenes={obtenerOrdenes}
        />
      )}

    </PageScreen>
  );
}
