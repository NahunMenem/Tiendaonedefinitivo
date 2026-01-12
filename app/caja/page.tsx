"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const API = process.env.NEXT_PUBLIC_API_URL!;

type CajaResponse = {
  fecha_desde: string;
  fecha_hasta: string;
  neto_por_pago_moneda: Record<string, Record<string, number>>;
};

type RowDetalle = {
  metodo: string;
  moneda: "ARS" | "USD";
  total: number;
};

export default function CajaPage() {
  const hoy = new Date().toISOString().split("T")[0];

  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [data, setData] = useState<CajaResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // =====================
  // FETCH
  // =====================
  const cargarCaja = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API}/caja?fecha_desde=${desde}&fecha_hasta=${hasta}`,
        { credentials: "include" }
      );
      if (!res.ok) throw new Error();
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCaja();
  }, []);

  // =====================
  // TRANSFORMACIONES
  // =====================
  const detalle: RowDetalle[] = useMemo(() => {
    if (!data) return [];

    const rows: RowDetalle[] = [];

    Object.entries(data.neto_por_pago_moneda).forEach(
      ([metodo, monedas]) => {
        Object.entries(monedas).forEach(([moneda, total]) => {
          rows.push({
            metodo,
            moneda: moneda as "ARS" | "USD",
            total,
          });
        });
      }
    );

    return rows;
  }, [data]);

  const chartData = useMemo(
    () =>
      detalle.map((d) => ({
        label: `${d.metodo} (${d.moneda})`,
        total: d.total,
      })),
    [detalle]
  );

  const totalARS = useMemo(
    () =>
      detalle
        .filter((d) => d.moneda === "ARS")
        .reduce((acc, d) => acc + d.total, 0),
    [detalle]
  );

  const totalUSD = useMemo(
    () =>
      detalle
        .filter((d) => d.moneda === "USD")
        .reduce((acc, d) => acc + d.total, 0),
    [detalle]
  );

  // =====================
  // LOADING
  // =====================
  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1220] text-white">
        Cargando caja…
      </div>
    );
  }

  // =====================
  // UI
  // =====================
  return (
    <div className="min-h-screen p-6 bg-[#0B1220] text-white space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Caja
          </h1>
          <p className="text-sm text-white/70">
            Neto cobrado por método y moneda
          </p>
        </div>

        <div className="flex gap-3">
          <Input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white
                       focus-visible:ring-white"
          />
          <Input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white
                       focus-visible:ring-white"
          />
          <Button
            onClick={cargarCaja}
            disabled={loading}
            className="text-white"
          >
            Aplicar
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-[#0F172A] border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="text-white">
              Total ARS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-white">
              ${totalARS.toLocaleString("es-AR")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#0F172A] border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="text-white">
              Total USD
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-white">
              USD {totalUSD.toLocaleString("en-US")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator className="bg-slate-700" />

      {/* TABLA */}
      <Card className="bg-[#0F172A] border-slate-800 text-white">
        <CardHeader>
          <CardTitle className="text-white">
            Detalle por método
          </CardTitle>
          <CardDescription className="text-white/70">
            Auditoría de caja
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-700">
                <TableHead className="text-white">
                  Método
                </TableHead>
                <TableHead className="text-white">
                  Moneda
                </TableHead>
                <TableHead className="text-right text-white">
                  Total
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detalle.map((d, i) => (
                <TableRow
                  key={i}
                  className="border-slate-800"
                >
                  <TableCell className="capitalize text-white">
                    {d.metodo}
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-slate-800 text-white border border-slate-600">
                      {d.moneda}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold text-white">
                    {d.moneda === "USD"
                      ? `USD ${d.total.toLocaleString("en-US")}`
                      : `$${d.total.toLocaleString("es-AR")}`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* GRÁFICO */}
      <Card className="bg-[#0F172A] border-slate-800 text-white">
        <CardHeader>
          <CardTitle className="text-white">
            Neto por método
          </CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <XAxis dataKey="label" stroke="#FFFFFF" />
              <YAxis stroke="#FFFFFF" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#020617",
                  border: "1px solid #334155",
                  color: "#fff",
                }}
              />
              <Bar dataKey="total" fill="#ffffff" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
