
import { useEffect, useState } from "react";
import api from "../services/api";

export default function OrdenesMesero({ onAbrirOrden }) {
  const [ordenes, setOrdenes] = useState([]);

  useEffect(() => {
    obtenerOrdenes();
  }, []);

  const obtenerOrdenes = async () => {
    try {
      const res = await api.get("/orders");

      const filtradas = res.data.filter(
        o => o.tipo === "LLEVAR"
      );

      setOrdenes(filtradas);

    } catch (err) {
      console.error("Error al cargar órdenes:", err.response?.data);
    }
  };

  const puedeEditar = (estado) => estado === "ORDENADA";

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-6">
      <h1 className="text-2xl font-bold mb-6">Órdenes</h1>

      <div className="grid grid-cols-4 gap-4">

        {ordenes.length === 0 && (
          <p className="text-gray-500">No hay órdenes</p>
        )}

        {ordenes.map(o => (
          <div key={o.id} className="bg-white p-4 rounded-xl shadow">

            <div className="flex justify-between mb-2">
              <div>
                <p className="font-bold">Orden #{o.id}</p>
                <p className="text-sm text-gray-500">{o.cliente}</p>
              </div>

              <span className="text-xs bg-blue-100 px-2 py-1 rounded">
                {o.estado}
              </span>
            </div>

            <div className="mb-2 font-semibold">
              ${o.total?.toFixed(2)}
            </div>

            <div className="text-sm text-gray-600">
              {o.items?.map((item, i) => (
                <div key={i}>
                  • {item.producto?.nombre} x{item.cantidad}
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">

              <button
                disabled={!puedeEditar(o.estado)}
                onClick={() => {
                  if (puedeEditar(o.estado)) onAbrirOrden(o);
                }}
                className={`px-2 py-1 rounded text-white text-sm ${
                  puedeEditar(o.estado)
                    ? "bg-yellow-500"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                Editar
              </button>

              <button
                onClick={async () => {
                  if (!window.confirm("¿Cancelar esta orden?")) return;

                  try {
                    await api.delete(`/orders/${o.id}`);
                    await obtenerOrdenes();
                  } catch (err) {
                    console.error("Error al cancelar:", err.response?.data);
                  }
                }}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm"
              >
                Cancelar
              </button>

              {/* ✅ 🔥 NUEVO: MANDAR A CAJA (FACTURA REAL) */}
              {o.estado === "DESPACHADA" && (
                <button
                  onClick={async () => {
                    if (!window.confirm("¿Mandar esta orden a caja?")) return;

                    try {
                      // ✅ crear factura
                      await api.post(`/facturas/desde-orden/${o.id}`);

                      // ✅ eliminar orden
                      await api.delete(`/orders/${o.id}`);

                      // ✅ refrescar
                      await obtenerOrdenes();

                    } catch (err) {
                      console.error("Error al mandar a caja:", err.response?.data);
                    }
                  }}
                  className="bg-indigo-500 text-white px-2 py-1 rounded text-sm hover:bg-indigo-600"
                >
                  Mandar a Caja
                </button>
              )}

            </div>

          </div>
        ))}

      </div>
    </div>
  );
}
