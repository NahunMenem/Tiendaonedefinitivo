"use client";

import { useEffect, useState } from "react";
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
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API = process.env.NEXT_PUBLIC_API_URL!;
const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const hoy = new Date().toISOString().split("T")[0];

  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState(hoy);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const cargarDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API}/dashboard?fecha_desde=${desde}&fecha_hasta=${hasta}`,
        { credentials: "include" }
      );
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  if (!data) return null;

  // =========================
  // MONEDAS
  // =========================
  const monedas = Array.from(
    new Set([
      ...Object.keys(data.ingresos_por_moneda || {}),
      ...Object.keys(data.costo_por_moneda || {}),
      ...Object.keys(data.ganancia_por_moneda || {}),
    ])
  );

  const barrasPorMoneda = monedas.map((m) => ({
    moneda: m,
    Ingresos: data.ingresos_por_moneda?.[m] || 0,
    Costos: data.costo_por_moneda?.[m] || 0,
    Ganancia: data.ganancia_por_moneda?.[m] || 0,
  }));

  const tortaDistribucion = data.distribucion_ventas.map((d: any) => ({
    name: d.tipo,
    value: d.total,
  }));

  // =========================
  // UI
  // =========================
  return (
    <div className="min-h-screen bg-[#0B1220] text-white p-6 space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Dashboard Financiero
          </h1>
          <p className="text-sm text-white/70">
            Ingresos reales, costos y ganancia neta por período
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
            onClick={cargarDashboard}
            disabled={loading}
            className="text-white"
          >
            Aplicar
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {monedas.map((m) => {
          const ingresos = data.ingresos_por_moneda?.[m] || 0;
          const costos = data.costo_por_moneda?.[m] || 0;
          const ganancia = data.ganancia_por_moneda?.[m] || 0;

          return (
            <Card
              key={m}
              className="bg-[#0F172A] border-slate-800 text-white"
            >
              <CardHeader className="pb-1">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm text-white">
                    Resultado {m}
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="text-white border-white/40"
                  >
                    {m}
                  </Badge>
                </div>
                <CardDescription className="text-white/70">
                  Ingresos − Costos − Egresos
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm text-white">
                  <span>Ingresos</span>
                  <span className="text-green-400">
                    {m} {ingresos.toLocaleString("es-AR")}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-white">
                  <span>Costos</span>
                  <span className="text-yellow-400">
                    {m} {costos.toLocaleString("es-AR")}
                  </span>
                </div>

                <Separator className="bg-slate-700" />

                <div
                  className={`text-2xl font-bold ${
                    ganancia >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {m} {ganancia.toLocaleString("es-AR")}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Separator className="bg-slate-700" />

      {/* GRÁFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BARRAS */}
        <Card className="bg-[#0F172A] border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="text-white">
              Ingresos vs Costos vs Ganancia
            </CardTitle>
            <CardDescription className="text-white/70">
              Comparación financiera por moneda
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer>
              <BarChart data={barrasPorMoneda}>
                <XAxis dataKey="moneda" stroke="#FFFFFF" />
                <YAxis stroke="#FFFFFF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#020617",
                    border: "1px solid #334155",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="Ingresos" fill="#22c55e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Costos" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Ganancia" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* TORTA */}
        <Card className="bg-[#0F172A] border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="text-white">
              Origen de ingresos
            </CardTitle>
            <CardDescription className="text-white/70">
              Productos vs Reparaciones
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={tortaDistribucion}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {tortaDistribucion.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#020617",
                    border: "1px solid #334155",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
