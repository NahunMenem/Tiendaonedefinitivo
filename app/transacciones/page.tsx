"use client";

import { useState } from "react";
import { Trash2, FileDown, Wrench } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const API = process.env.NEXT_PUBLIC_API_URL!;

// ===============================
// TYPES
// ===============================
type Pago = {
  metodo: string;
  moneda: "ARS" | "USD";
  monto: number;
};

type ItemVenta = {
  producto: string;
  cantidad: number;
  precio_unitario: number;
  moneda: "ARS" | "USD";
  total: number;
  tipo_precio: string;
};

type Venta = {
  id: number;
  fecha: string;
  dni_cliente: string;
  total: number;
  items: ItemVenta[];
  pagos: Pago[];
};

type Reparacion = {
  id: number;
  fecha: string;
  cliente: string;
  equipo: string;
  reparacion: string;
  total: number;
  pagos: Pago[];
};

// ===============================
// HELPERS
// ===============================
const formatMonto = (monto: number, moneda: "ARS" | "USD") =>
  moneda === "USD"
    ? `USD ${monto.toLocaleString("en-US")}`
    : `$${monto.toLocaleString("es-AR")}`;

// ===============================
// COMPONENT
// ===============================
export default function TransaccionesPage() {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [reparaciones, setReparaciones] = useState<Reparacion[]>([]);
  const [loading, setLoading] = useState(false);

  // ===============================
  // 🔍 BUSCAR
  // ===============================
  const buscar = async () => {
    if (!desde || !hasta) {
      toast.error("Seleccioná fecha desde y hasta");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${API}/transacciones?desde=${desde}T00:00:00&hasta=${hasta}T23:59:59`,
        { credentials: "include" }
      );
      if (!res.ok) throw new Error();
      const data = await res.json();

      setVentas(data?.ventas || []);
      setReparaciones(data?.reparaciones || []);
    } catch {
      toast.error("Error al cargar transacciones");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // 📤 EXPORTAR EXCEL
  // ===============================
  const exportarExcel = () => {
    if (!desde || !hasta) {
      toast.error("Seleccioná fechas");
      return;
    }
    window.open(
      `${API}/transacciones/exportar?desde=${desde}T00:00:00&hasta=${hasta}T23:59:59`,
      "_blank"
    );
  };

  // ===============================
  // ❌ ANULAR VENTA
  // ===============================
  const anularVenta = async (id: number) => {
    if (!confirm("¿Anular esta venta?")) return;
    try {
      const res = await fetch(`${API}/transacciones/${id}/anular`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error();
      toast.success("Venta anulada");
      buscar();
    } catch {
      toast.error("No se pudo anular la venta");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-[#0B1220] text-white space-y-6">
      <h1 className="text-2xl font-bold text-white">
        Transacciones
      </h1>

      {/* FILTROS */}
      <Card className="bg-[#0F172A] border border-slate-800 text-white">
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div className="space-y-1">
            <label className="text-sm text-white">Desde</label>
            <Input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="bg-slate-900 border-slate-700 text-white focus-visible:ring-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm text-white">Hasta</label>
            <Input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="bg-slate-900 border-slate-700 text-white focus-visible:ring-white"
            />
          </div>

          <Button onClick={buscar} disabled={loading}>
            Buscar
          </Button>

          <Button
            variant="outline"
            onClick={exportarExcel}
            className="border-white text-black hover:bg-white/10"
          >
            <FileDown className="mr-2 h-4 w-4" />
            Excel
          </Button>
        </CardContent>
      </Card>

      {/* ===============================
          🛒 VENTAS (SIN CAMBIOS)
      =============================== */}
      <div className="space-y-4">
        {ventas.map((v) => (
          <Card
            key={`venta-${v.id}`}
            className="bg-[#0F172A] border border-slate-800 text-white"
          >
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg">
                    Venta #{v.id}
                  </CardTitle>
                  <p className="text-xs text-white/70">
                    {new Date(v.fecha).toLocaleString("es-AR")}
                  </p>
                  <p className="text-xs">DNI Cliente: {v.dni_cliente}</p>
                </div>

                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => anularVenta(v.id)}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-1">Producto</th>
                      <th className="text-center">Cant.</th>
                      <th className="text-right">Precio</th>
                      <th className="text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.items.map((i, idx) => (
                      <tr key={idx} className="border-b border-slate-800">
                        <td>{i.producto}</td>
                        <td className="text-center">{i.cantidad}</td>
                        <td className="text-right">
                          {formatMonto(i.precio_unitario, i.moneda)}
                        </td>
                        <td className="text-right font-semibold">
                          {formatMonto(i.total, i.moneda)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {v.pagos.map((p, i) => (
                  <div
                    key={i}
                    className="flex justify-between px-3 py-2 rounded-md bg-slate-900 border border-slate-700 text-sm"
                  >
                    <span className="capitalize">{p.metodo}</span>
                    <span className="font-semibold">
                      {formatMonto(p.monto, p.moneda)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end text-lg font-bold">
                Total venta: ${v.total.toLocaleString("es-AR")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ===============================
          🔧 REPARACIONES (AGREGADO)
      =============================== */}
      {reparaciones.length > 0 && (
        <>
          <Separator className="bg-slate-700" />

          <h2 className="text-xl font-bold flex items-center gap-2">
            <Wrench size={18} />
            Reparaciones
          </h2>

          <div className="space-y-4">
            {reparaciones.map((r) => (
              <Card
                key={`rep-${r.id}`}
                className="bg-[#0F172A] border border-slate-800 text-white"
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    Reparación #{r.id}
                  </CardTitle>
                  <p className="text-xs text-white/70">
                    {new Date(r.fecha).toLocaleString("es-AR")}
                  </p>
                  <p className="text-xs">
                    {r.cliente} · {r.equipo}
                  </p>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="text-sm">{r.reparacion}</p>

                  {r.pagos.map((p, i) => (
                    <div
                      key={i}
                      className="flex justify-between px-3 py-2 rounded-md bg-slate-900 border border-slate-700 text-sm"
                    >
                      <span className="capitalize">{p.metodo}</span>
                      <span className="font-semibold">
                        {formatMonto(p.monto, p.moneda)}
                      </span>
                    </div>
                  ))}

                  <div className="flex justify-end text-lg font-bold">
                    Total reparación: ${r.total.toLocaleString("es-AR")}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
