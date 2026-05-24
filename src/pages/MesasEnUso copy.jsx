
import api from "../services/api";

export default function MesasEnUso({ ordenes, onAbrirMesa, refrescarOrdenes }) {

  const puedeEditar = (estado) => estado === "ORDENADA";

  const mesas = ordenes.filter(
    o => o.tipo === "LOCAL" && o.estado !== "COBRADA"
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Mesas en Uso</h1>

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
                    await refrescarOrdenes(); // ✅ actualiza lista
                  } catch (err) {
                    console.error("Error al cancelar:", err.response?.data);
                  }
                }}
                className="bg-red-500 text-white px-2 py-1 rounded text-sm"
              >
                Cancelar
              </button>
              

{o.estado === "DESPACHADA" && (
  <button
    onClick={async (e) => {
      e.stopPropagation();

      if (!window.confirm("¿Mandar esta orden a caja?")) return;

      try {
        await api.put(`/orders/${o.id}`, {
          estado: "COBRADA" // ✅ SOLO ESTO
        });

        await refrescarOrdenes();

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
