
import { useEffect, useState } from "react";
import api from "../services/api";
import PageScreen from "../components/PageScreen";

export default function Reporte() {
  const [data, setData] = useState({});

  useEffect(() => {
    obtenerReporte();
  }, []);

  const obtenerReporte = async () => {
    const res = await api.get("/orders/reporte");
    setData(res.data);
  };

  return (
    <PageScreen
      title="Reporte de Ventas"
      subtitle="Resumen general de órdenes y ventas"
    >

      <div className="grid grid-cols-3 gap-6">

        {/* TOTAL VENTAS */}
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Total Vendido</h2>
          <p className="text-2xl font-bold text-green-600">
            ${data.totalVentas?.toFixed(2)}
          </p>
        </div>

        {/* ORDENES */}
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Órdenes</h2>
          <p className="text-2xl font-bold">
            {data.totalOrdenes}
          </p>
        </div>

        {/* PROMEDIO */}
        <div className="bg-white p-6 rounded-xl shadow text-center">
          <h2 className="text-gray-500">Promedio por Orden</h2>
          <p className="text-2xl font-bold text-blue-600">
            ${data.promedio?.toFixed(2)}
          </p>
        </div>

      </div>
    </PageScreen>
  );
}
