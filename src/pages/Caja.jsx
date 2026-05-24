import { useEffect, useState } from "react";
import api from "../services/api";
import PageScreen from "../components/PageScreen";

export default function Caja() {

  const [ordenes, setOrdenes] = useState([]);
  const [vista, setVista] = useState("pendientes");

  const [modalPago, setModalPago] = useState(null);
  const [modalFinal, setModalFinal] = useState(null);
  const [modalPos, setModalPos] = useState(null);

  // ✅ DETALLE FACTURA
  const [modalDetalle, setModalDetalle] = useState(null);

  // ✅ POS STATES
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [estadoPos, setEstadoPos] = useState("esperando");

  // ✅ EFECTIVO
  const [efectivoRecibido, setEfectivoRecibido] = useState("");

  useEffect(() => {
    obtenerOrdenes();
  }, []);

  const obtenerOrdenes = async () => {

    try {

      const res = await api.get("/facturas");

      setOrdenes(res.data || []);

    } catch (error) {

      console.error(error);

    }
  };

  // ✅ COBRAR FACTURAS
  const cobrarFinal = async (grupo) => {

    try {

      await Promise.all(
        grupo.map(f =>
          api.put(`/facturas/${f.id}/estado?estado=COBRADA`)
        )
      );

      // ✅ REFRESCAR ORDENES
      await obtenerOrdenes();

    } catch (error) {

      console.error(error);
      alert("Error cobrando facturas");

    }
  };

  // ✅ ANULAR FACTURAS
  const anular = async (grupo) => {

    try {

      await Promise.all(
        grupo.map(f =>
          api.put(`/facturas/${f.id}/estado?estado=ANULADA`)
        )
      );

      // ✅ REFRESCAR ORDENES
      await obtenerOrdenes();

    } catch (error) {

      console.error(error);
      alert("Error anulando facturas");

    }
  };

  // ✅ IMPRIMIR TICKET
  const imprimirTicket = (grupo, metodo = "EFECTIVO") => {

    const totalGeneral = grupo.reduce(
      (acc, f) => acc + f.total,
      0
    );

    let contenido = `
    <html>
    <body style="font-family: monospace; width:250px; padding:10px;">

      <div style="text-align:center;">
        <h2>PIDE Y COME</h2>
        <p>EL SALVADOR</p>
        <p>--------------------------</p>
      </div>
    `;

    grupo.forEach(f => {

      contenido += `
        <p><strong>Factura #${f.id}</strong></p>
        <p>Cliente: ${f.cliente}</p>
        <p>Fecha: ${new Date(f.fecha).toLocaleString()}</p>
        <p>Mesero: ${f.mesero}</p>
        <p>Pago: ${metodo}</p>

        <hr/>
      `;

      f.items.forEach(i => {

        contenido += `
          <div style="display:flex;justify-content:space-between;">
            <span>${i.producto} x${i.cantidad}</span>
            <span>$${(i.precio * i.cantidad).toFixed(2)}</span>
          </div>
        `;
      });

      contenido += `
        <hr/>
        <div style="display:flex;justify-content:space-between;font-weight:bold;">
          <span>Subtotal</span>
          <span>$${f.total.toFixed(2)}</span>
        </div>

        <br/>
      `;
    });

    contenido += `
      <hr/>

      <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:bold;">
        <span>TOTAL</span>
        <span>$${totalGeneral.toFixed(2)}</span>
      </div>

      <br/>

      <p style="text-align:center;">
        ¡GRACIAS POR SU VISITA!
      </p>

    </body>
    </html>
    `;

    const w = window.open("", "", "width=300,height=600");

    w.document.write(contenido);
    w.document.close();
    w.print();
  };

  // ✅ TOTAL ACTUAL
  const totalActual = modalPago
    ? modalPago.reduce((acc, f) => acc + f.total, 0)
    : 0;

  // ✅ EFECTIVO
  const pagarEfectivo = () => {

    setModalFinal({
      grupo: modalPago,
      metodo: "EFECTIVO"
    });

    setModalPago(null);
  };

  // ✅ TARJETA
  const pagarTarjeta = () => {

    setModalPos(modalPago);

    setModalPago(null);

    setEstadoPos("esperando");
  };

  // ✅ PROCESAR TARJETA
  const procesarTarjeta = async () => {

    setProcesandoPago(true);
    setEstadoPos("leyendo");

    await new Promise(r => setTimeout(r, 1500));

    setEstadoPos("procesando");

    await new Promise(r => setTimeout(r, 2000));

    const aprobado = Math.random() > 0.2;

    if (!aprobado) {

      setEstadoPos("rechazado");

      setProcesandoPago(false);

      return;
    }

    setEstadoPos("aprobado");

    setProcesandoPago(false);

    setTimeout(() => {

      setModalFinal({
        grupo: modalPos,
        metodo: "TARJETA"
      });

      setModalPos(null);

    }, 1500);
  };

  // ✅ FINALIZAR COBRO
  const finalizar = async () => {

    try {

      await cobrarFinal(modalFinal.grupo);

      imprimirTicket(
        modalFinal.grupo,
        modalFinal.metodo
      );

      // ✅ LIMPIAR TODO
      setModalFinal(null);
      setModalPago(null);
      setModalPos(null);
      setEfectivoRecibido("");

      // ✅ ASEGURAR REFRESH
      await obtenerOrdenes();

      // ✅ CAMBIAR A COBRADAS
      setVista("cobradas");

    } catch (error) {

      console.error(error);

    }
  };

  // ✅ FILTRAR
  const filtrar = () => {

    if (vista === "pendientes") {
      return ordenes.filter(o => !o.estado);
    }

    if (vista === "cobradas") {
      return ordenes.filter(
        o => o.estado === "COBRADA"
      );
    }

    if (vista === "anuladas") {
      return ordenes.filter(
        o => o.estado === "ANULADA"
      );
    }

    return [];
  };

  // ✅ AGRUPAR SOLO PENDIENTES
  const agrupar = () => {

    const g = {};

    ordenes
      .filter(o => !o.estado)
      .forEach(o => {

        const key =
          o.tipo === "LOCAL"
            ? `Mesa ${o.mesa}`
            : `Llevar ${o.id}`;

        if (!g[key]) {
          g[key] = [];
        }

        g[key].push(o);
      });

    return g;
  };

  return (
    <PageScreen
      title="Caja"
      subtitle="Gestión de cobros y facturas"
      extra={new Date().toLocaleString()}
    >

      <div className="flex items-center mb-6">
        <h1 className="text-3xl font-bold">💰 Caja</h1>
      </div>

      {/* ====================================== */}
      {/* TABS */}
      {/* ====================================== */}

      <div className="flex gap-3 mb-6">

        <button
          onClick={() => setVista("pendientes")}
          className={`px-5 py-2 rounded-xl font-semibold transition ${
            vista === "pendientes"
              ? "bg-gray-800 text-white"
              : "bg-white shadow"
          }`}
        >
          Pendientes
        </button>

        <button
          onClick={() => setVista("cobradas")}
          className={`px-5 py-2 rounded-xl font-semibold transition ${
            vista === "cobradas"
              ? "bg-green-600 text-white"
              : "bg-white shadow"
          }`}
        >
          Cobradas
        </button>

        <button
          onClick={() => setVista("anuladas")}
          className={`px-5 py-2 rounded-xl font-semibold transition ${
            vista === "anuladas"
              ? "bg-red-600 text-white"
              : "bg-white shadow"
          }`}
        >
          Anuladas
        </button>

      </div>

      {/* ====================================== */}
      {/* PENDIENTES */}
      {/* ====================================== */}

      {vista === "pendientes" && (

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {Object.entries(agrupar()).map(([key, grupo]) => {

            const total = grupo.reduce(
              (a, o) => a + o.total,
              0
            );

            return (

              <div
                key={key}
                className="bg-white rounded-2xl shadow-lg p-5 border"
              >

                <div className="flex justify-between items-center mb-4">

                  <h2 className="font-bold text-xl">
                    {key}
                  </h2>

                  <span className="bg-orange-100 text-orange-700 text-xs px-3 py-1 rounded-full">
                    {grupo.length} facturas
                  </span>

                </div>

                {grupo.map(f => (

                  <div
                    key={f.id}
                    className="mb-4 border-b pb-3"
                  >

                    <div className="flex justify-between">

                      <p className="font-bold">
                        #{f.id}
                      </p>

                      <p className="font-semibold text-green-600">
                        ${f.total.toFixed(2)}
                      </p>

                    </div>

                    <p className="text-sm text-gray-600">
                      {f.cliente}
                    </p>

                    {f.items.map((i, idx) => (

                      <div
                        key={idx}
                        className="flex justify-between text-sm mt-1"
                      >

                        <span>
                          {i.producto} x{i.cantidad}
                        </span>

                        <span>
                          $
                          {(i.precio * i.cantidad).toFixed(2)}
                        </span>

                      </div>

                    ))}

                  </div>

                ))}

                <div className="bg-gray-100 rounded-xl p-3 mt-3">

                  <div className="flex justify-between font-bold text-lg">

                    <span>Total</span>

                    <span>
                      ${total.toFixed(2)}
                    </span>

                  </div>

                </div>

                <div className="flex gap-2 mt-4">

                  <button
                    onClick={() => setModalPago(grupo)}
                    className="bg-green-500 hover:bg-green-600 text-white w-full py-3 rounded-xl font-semibold transition"
                  >
                    💵 Cobrar
                  </button>

                  <button
                    onClick={async () => {

                      await anular(grupo);

                      // ✅ CAMBIAR A ANULADAS
                      setVista("anuladas");
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white w-full py-3 rounded-xl font-semibold transition"
                  >
                    ❌ Anular
                  </button>

                </div>

              </div>

            );

          })}

        </div>

      )}

      {/* ====================================== */}
      {/* COBRADAS / ANULADAS */}
      {/* ====================================== */}

      {vista !== "pendientes" && (

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {filtrar().map(f => (

            <div
              key={f.id}
              className="bg-white rounded-2xl shadow-lg p-5"
            >

              <div className="flex justify-between items-center mb-4">

                <h2 className="font-bold text-xl">
                  Factura #{f.id}
                </h2>

                <span
                  className={`text-xs px-3 py-1 rounded-full text-white ${
                    vista === "cobradas"
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                >
                  {vista === "cobradas"
                    ? "COBRADA"
                    : "ANULADA"}
                </span>

              </div>

              <p className="mb-1">
                <strong>Cliente:</strong> {f.cliente}
              </p>

              <p className="text-sm text-gray-500">
                {new Date(f.fecha).toLocaleString()}
              </p>

              <div className="flex justify-between mt-5 text-lg font-bold">

                <span>Total</span>

                <span>
                  ${f.total.toFixed(2)}
                </span>

              </div>

              <button
                onClick={() => setModalDetalle(f)}
                className="bg-orange-500 hover:bg-orange-600 text-white w-full py-3 rounded-xl mt-5 font-semibold"
              >
                👁 Ver detalle
              </button>

            </div>

          ))}

        </div>

      )}

      {/* ====================================== */}
      {/* MODAL PAGO */}
      {/* ====================================== */}

      {modalPago && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white rounded-2xl p-6 w-[400px] shadow-2xl">

            <h2 className="text-2xl font-bold mb-5">
              Método de pago
            </h2>

            <div className="bg-gray-100 p-4 rounded-xl mb-5">

              <div className="flex justify-between text-xl font-bold">

                <span>Total:</span>

                <span>
                  ${totalActual.toFixed(2)}
                </span>

              </div>

            </div>

            <button
              onClick={pagarEfectivo}
              className="bg-green-500 hover:bg-green-600 text-white w-full py-4 rounded-xl mb-3 text-lg font-semibold"
            >
              💵 Efectivo
            </button>

            <button
              onClick={pagarTarjeta}
              className="bg-blue-500 hover:bg-blue-600 text-white w-full py-4 rounded-xl mb-3 text-lg font-semibold"
            >
              💳 Tarjeta
            </button>

            <button
              onClick={() => setModalPago(null)}
              className="bg-gray-400 hover:bg-gray-500 text-white w-full py-3 rounded-xl"
            >
              Cancelar
            </button>

          </div>

        </div>

      )}

      {/* ====================================== */}
      {/* POS */}
      {/* ====================================== */}

      {modalPos && (

        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

          <div className="bg-gray-900 text-white rounded-3xl p-8 w-[380px] shadow-2xl">

            <div className="text-center">

              <h2 className="text-3xl font-bold mb-2">
                POS
              </h2>

              <p className="text-gray-400 mb-6">
                Terminal Bancaria
              </p>

              <div className="bg-black rounded-2xl p-5 mb-6">

                <p className="text-gray-400 text-sm">
                  TOTAL
                </p>

                <h1 className="text-4xl font-bold text-green-400">
                  $
                  {modalPos
                    .reduce((a, o) => a + o.total, 0)
                    .toFixed(2)}
                </h1>

              </div>

              {estadoPos === "esperando" && (
                <>
                  <p className="mb-6">
                    Inserte o acerque la tarjeta
                  </p>

                  <button
                    onClick={procesarTarjeta}
                    className="bg-green-500 hover:bg-green-600 w-full py-4 rounded-2xl font-bold text-lg"
                  >
                    Procesar pago
                  </button>
                </>
              )}

              {estadoPos === "leyendo" && (
                <div className="py-10">
                  <div className="animate-pulse text-5xl mb-4">
                    💳
                  </div>

                  <p>Leyendo tarjeta...</p>
                </div>
              )}

              {estadoPos === "procesando" && (
                <div className="py-10">
                  <div className="animate-spin text-5xl mb-4">
                    ⚙️
                  </div>

                  <p>Procesando transacción...</p>
                </div>
              )}

              {estadoPos === "aprobado" && (
                <div className="py-10 text-green-400">
                  <div className="text-6xl mb-4">
                    ✅
                  </div>

                  <p className="text-2xl font-bold">
                    Pago aprobado
                  </p>
                </div>
              )}

              {estadoPos === "rechazado" && (
                <div className="py-10 text-red-400">

                  <div className="text-6xl mb-4">
                    ❌
                  </div>

                  <p className="text-2xl font-bold mb-4">
                    Tarjeta rechazada
                  </p>

                  <button
                    onClick={() => {

                      setEstadoPos("esperando");

                    }}
                    className="bg-red-500 hover:bg-red-600 w-full py-3 rounded-xl"
                  >
                    Reintentar
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

      )}

      {/* ====================================== */}
      {/* FACTURA FINAL */}
      {/* ====================================== */}

      {modalFinal && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white rounded-2xl p-6 w-[500px] max-h-[80vh] overflow-y-auto shadow-2xl">

            <h2 className="text-2xl font-bold mb-5">
              Factura Final
            </h2>

            <div className="bg-green-100 text-green-700 rounded-xl p-3 mb-5 font-semibold">

              Método de pago: {modalFinal.metodo}

            </div>

            {modalFinal.grupo.map(f => (

              <div
                key={f.id}
                className="mb-6 border-b pb-4"
              >

                <div className="flex justify-between mb-2">

                  <h3 className="font-bold">
                    Factura #{f.id}
                  </h3>

                  <span className="font-bold text-green-600">
                    ${f.total.toFixed(2)}
                  </span>

                </div>

                <p>{f.cliente}</p>

                <p className="text-sm text-gray-500 mb-3">
                  {new Date(f.fecha).toLocaleString()}
                </p>

                {f.items.map((i, idx) => (

                  <div
                    key={idx}
                    className="flex justify-between text-sm mb-1"
                  >

                    <span>
                      {i.producto} x{i.cantidad}
                    </span>

                    <span>
                      $
                      {(i.precio * i.cantidad).toFixed(2)}
                    </span>

                  </div>

                ))}

              </div>

            ))}

            <button
              onClick={finalizar}
              className="bg-green-500 hover:bg-green-600 text-white w-full py-4 rounded-xl text-lg font-bold"
            >
              🖨 Finalizar e Imprimir
            </button>

          </div>

        </div>

      )}

      {/* ====================================== */}
      {/* DETALLE */}
      {/* ====================================== */}

      {modalDetalle && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white rounded-2xl p-6 w-[500px] max-h-[80vh] overflow-y-auto shadow-2xl">

            <h2 className="text-2xl font-bold mb-5">
              Factura #{modalDetalle.id}
            </h2>

            <div className="space-y-2 mb-5">

              <p>
                <strong>Cliente:</strong> {modalDetalle.cliente}
              </p>

              <p>
                <strong>Mesero:</strong> {modalDetalle.mesero}
              </p>

              <p>
                <strong>Fecha:</strong>{" "}
                {new Date(
                  modalDetalle.fecha
                ).toLocaleString()}
              </p>

            </div>

            {modalDetalle.items.map((i, idx) => (

              <div
                key={idx}
                className="flex justify-between mb-2"
              >

                <span>
                  {i.producto} x{i.cantidad}
                </span>

                <span>
                  $
                  {(i.precio * i.cantidad).toFixed(2)}
                </span>

              </div>

            ))}

            <hr className="my-4" />

            <div className="flex justify-between text-2xl font-bold">

              <span>Total</span>

              <span>
                ${modalDetalle.total.toFixed(2)}
              </span>

            </div>

            <button
              onClick={() => setModalDetalle(null)}
              className="bg-gray-500 hover:bg-gray-600 text-white w-full py-3 rounded-xl mt-6"
            >
              Cerrar
            </button>

          </div>

        </div>

      )}

    </PageScreen>

  );
}