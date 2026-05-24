
import { useEffect, useState } from "react";
import api from "../services/api";
import { connectSocket } from "../services/socket";
import PageScreen from "../components/PageScreen";

export default function Cocina() {
  const [ordenes, setOrdenes] = useState([]);

  useEffect(() => {
    obtenerOrdenes();

    try {
      connectSocket(() => {
        obtenerOrdenes();
      });
    } catch (error) {
      console.error("WebSocket error:", error);
    }
  }, []);

  const obtenerOrdenes = async () => {
    const res = await api.get("/orders");
    setOrdenes(res.data);
  };

  const cambiarEstado = async (orden) => {
    let nuevoEstado = orden.estado;

    if (orden.estado === "ORDENADA") nuevoEstado = "RECIBIDA";
    else if (orden.estado === "RECIBIDA") nuevoEstado = "PREPARANDO";
    else if (orden.estado === "PREPARANDO") nuevoEstado = "DESPACHADA";

    await api.put(`/orders/${orden.id}`, {
      ...orden,
      estado: nuevoEstado
    });

    obtenerOrdenes();
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case "ORDENADA":
        return "bg-yellow-100 text-yellow-700";
      case "RECIBIDA":
        return "bg-blue-100 text-blue-700";
      case "PREPARANDO":
        return "bg-orange-100 text-orange-700";
      case "DESPACHADA":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const estados = ["ORDENADA", "RECIBIDA", "PREPARANDO", "DESPACHADA"];

  return (
    <PageScreen
      title="Cocina"
      subtitle="Panel de órdenes y estados de preparación"
      extra={new Date().toLocaleString()}
    >

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {estados.map((estado) => (
          <div key={estado} className="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-4 border-b border-gray-200 text-center">
              <h2 className="text-lg font-semibold text-gray-800">{estado}</h2>
            </div>

            <div className="space-y-4 p-4">
              {ordenes.filter((o) => o.estado === estado).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-500">
                  No hay órdenes en esta etapa.
                </div>
              ) : (
                ordenes
                  .filter((o) => o.estado === estado)
                  .map((o) => (
                    <div key={o.id} className="rounded-3xl border border-gray-200 bg-gray-50 p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {o.tipo === "LOCAL" ? `Mesa ${o.mesa}` : "Para Llevar"}
                          </h3>
                          <p className="text-sm text-gray-500">{o.cliente}</p>
                        </div>
                        <span className="text-xs text-gray-400">#{o.id}</span>
                      </div>

                      <div className="space-y-1 text-sm text-gray-700 mb-3">
                        {o.items?.map((item, i) => (
                          <div key={i} className="flex justify-between gap-3">
                            <span>{item.producto?.nombre}</span>
                            <span className="font-semibold">x{item.cantidad}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-3">
                        <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${getEstadoColor(o.estado)}`}>
                          {o.estado}
                        </span>

                        {o.estado !== "DESPACHADA" && (
                          <button
                            onClick={() => cambiarEstado(o)}
                            className="w-full rounded-2xl bg-orange-500 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                          >
                            Avanzar
                          </button>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        ))}
      </div>
    </PageScreen>
  );
}
``
