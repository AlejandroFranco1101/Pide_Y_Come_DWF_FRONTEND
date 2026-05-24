
import { useState } from "react"; // ✅ IMPORTANTE
import api from "../services/api";

export default function MesasEnUso({ ordenes, onAbrirMesa, refrescarOrdenes }) {

  const [ticket, setTicket] = useState(null);

  const puedeEditar = (estado) => estado === "ORDENADA";

  const mesas = ordenes.filter(
    o => o.tipo === "LOCAL" && o.estado !== "COBRADA"
  );

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-6">
      <h1 className="text-2xl font-bold mb-6">Mesas en Uso</h1>

      <div className="grid grid-cols-4 gap-4">

        {mesas.length === 0 && (
          <p className="text-gray-500">No hay mesas en uso</p>
        )}

        {mesas.map(o => (
          <div
            key={o.id}
            onClick={() => puedeEditar(o.estado) && onAbrirMesa(o)}
            className={`bg-white p-4 rounded-xl shadow ${
              puedeEditar(o.estado)
                ? "cursor-pointer hover:bg-gray-100"
                : "cursor-not-allowed"
            }`}
          >

            {/* HEADER */}
            <div className="flex justify-between mb-2">
              <div>
                <p className="font-bold">Mesa {o.mesa}</p>
                <p className="text-sm text-gray-500">{o.cliente}</p>
              </div>

              <span className="text-xs bg-blue-100 px-2 py-1 rounded">
                {o.estado}
              </span>
            </div>

            {/* TOTAL */}
            <div className="mb-2 font-semibold">
              ${o.total?.toFixed(2)}
            </div>

            {/* ITEMS */}
            <div className="text-sm text-gray-600">
              {o.items?.map((item, i) => (
                <div key={i}>
                  • {item.producto?.nombre} x{item.cantidad}
                </div>
              ))}
            </div>

            {/* BOTONES */}
            <div className="mt-3 flex gap-2">

              {/* EDITAR */}
              <button
                disabled={!puedeEditar(o.estado)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (puedeEditar(o.estado)) onAbrirMesa(o);
                }}
                className={`px-2 py-1 rounded text-white text-sm ${
                  puedeEditar(o.estado)
                    ? "bg-yellow-500"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                Editar
              </button>

              {/* CANCELAR */}
              <button
                onClick={async (e) => {
                  e.stopPropagation();

                  if (!window.confirm("¿Cancelar esta orden?")) return;

                  try {
                    await api.delete(`/orders/${o.id}`);
                    await refrescarOrdenes();
                  } catch (err) {
                    console.error("Error al cancelar:", err.response?.data);
                  }
                }}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm"
              >
                Cancelar
              </button>

              {/* 🧾 IMPRIMIR */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setTicket(o);
                }}
                className="bg-gray-700 text-white px-2 py-1 rounded text-sm hover:bg-gray-800"
              >
                Cuenta
              </button>

              {/* MANDAR A CAJA */}
              {o.estado === "DESPACHADA" && (
                <button
                  onClick={async (e) => {
                    e.stopPropagation();

                    if (!window.confirm("¿Mandar esta orden a caja?")) return;

                    try {
                     
                        await api.post(`/facturas/desde-orden/${o.id}`);
                        await api.delete(`/orders/${o.id}`);


                      await refrescarOrdenes();

                    } catch (err) {
                      console.error("Error:", err.response?.data);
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

      
{ticket && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">

    <div className="bg-white p-4 rounded shadow w-64 text-xs font-mono">

      <div className="text-center mb-2">
        <p className="font-bold text-sm">PIDE Y COME 🍽️</p>
        <p>El Salvador</p>
      </div>

      <hr />

      
<div className="mt-2 mb-2">
  <p>Mesa: {ticket.mesa}</p>
  <p>Cliente: {ticket.cliente}</p>

  <p>Mesero: {ticket.mesero?.nombre || "Sistema"}</p> {/* ✅ 🔥 NUEVA LÍNEA */}

  <p>{new Date().toLocaleString()}</p>
</div>


      <hr />

      {/* PRODUCTOS */}
      <div className="mt-2">
        {ticket.items?.map((item, i) => {
          const subtotal = item.producto?.precio * item.cantidad;

          return (
            <div key={i} className="flex justify-between">
              <span>
                {item.producto?.nombre} x{item.cantidad}
              </span>
              <span>{subtotal.toFixed(2)}</span>
            </div>
          );
        })}
      </div>

      <hr className="mt-2" />

      {/* TOTAL */}
      <div className="flex justify-between font-bold mt-2 text-sm">
        <span>TOTAL</span>
        <span>${ticket.total?.toFixed(2)}</span>
      </div>

      <hr className="mt-2" />

      <p className="text-center mt-2">¡Gracias por su visita!</p>

      {/* BOTONES */}
      <div className="mt-4 flex gap-2">

        <button
          onClick={() => setTicket(null)}
          className="w-full bg-gray-400 text-white py-1 rounded"
        >
          Cerrar
        </button>

        <button
          onClick={() => window.print()}
          className="w-full bg-green-600 text-white py-1 rounded"
        >
          Imprimir
        </button>

      </div>

    </div>

  </div>
)}


    </div>
  );
}
