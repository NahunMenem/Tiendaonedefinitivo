"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  CheckCircle,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const API = process.env.NEXT_PUBLIC_API_URL!;

// =====================
// TYPES
// =====================
type Producto = {
  id: number;
  nombre: string;
  precio: number;
  precio_revendedor: number;
  stock: number;
  moneda: "ARS" | "USD";
};

type CarritoItem = {
  id: number | null;
  nombre: string;
  precio: number;
  cantidad: number;
  tipo_precio: string;
  moneda: "ARS" | "USD";
};

type Pago = {
  metodo: string;
  moneda: "ARS" | "USD";
  monto: number;
};

export default function VentasPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [totales, setTotales] = useState({ ARS: 0, USD: 0 });

  const [busqueda, setBusqueda] = useState("");
  const [tipoPrecio, setTipoPrecio] =
    useState<"venta" | "revendedor">("venta");
  const [dniCliente, setDniCliente] = useState("");

  const [pagos, setPagos] = useState<Pago[]>([]);
  const [nuevoPago, setNuevoPago] = useState<Pago>({
    metodo: "efectivo",
    moneda: "ARS",
    monto: 0,
  });

  // =====================
  // FETCH
  // =====================
  const cargarProductos = async () => {
    const params = new URLSearchParams();
    if (busqueda) params.append("busqueda", busqueda);

    const res = await fetch(`${API}/productos?${params}`);
    const data = await res.json();
    setProductos(data.items ?? []);
  };

  const cargarCarrito = async () => {
    const res = await fetch(`${API}/carrito`, {
      credentials: "include",
    });
    const data = await res.json();
    setCarrito(data.items ?? []);

    const ars = (data.items ?? [])
      .filter((i: CarritoItem) => i.moneda === "ARS")
      .reduce((a: number, i: CarritoItem) => a + i.precio * i.cantidad, 0);

    const usd = (data.items ?? [])
      .filter((i: CarritoItem) => i.moneda === "USD")
      .reduce((a: number, i: CarritoItem) => a + i.precio * i.cantidad, 0);

    setTotales({ ARS: ars, USD: usd });
  };

  useEffect(() => {
    cargarProductos();
  }, [busqueda]);

  useEffect(() => {
    cargarCarrito();
  }, []);

  // =====================
  // ACCIONES
  // =====================
  const agregarProducto = async (p: Producto) => {
    const res = await fetch(`${API}/carrito/agregar`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        producto_id: p.id,
        cantidad: 1,
        tipo_precio: tipoPrecio,
      }),
    });

    if (!res.ok) {
      toast.error("Stock insuficiente");
      return;
    }

    cargarCarrito();
  };

  const limpiarCarrito = async () => {
    if (!carrito.length) return;

    const ok = confirm("¿Seguro que querés limpiar el carrito?");
    if (!ok) return;

    const res = await fetch(`${API}/carrito/limpiar`, {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) {
      toast.error("Error al limpiar el carrito");
      return;
    }

    toast.success("Carrito limpiado");
    setPagos([]);
    setDniCliente("");
    cargarCarrito();
  };

  const registrarVenta = async () => {
    if (!carrito.length) {
      toast.error("El carrito está vacío");
      return;
    }

    if (!dniCliente) {
      toast.error("Ingresar DNI del cliente");
      return;
    }

    if (!pagos.length) {
      toast.error("Debe cargar al menos un pago");
      return;
    }

    const res = await fetch(`${API}/ventas/registrar`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dni_cliente: dniCliente,
        pagos,
      }),
    });

    if (!res.ok) {
      toast.error("Error al registrar la venta");
      return;
    }

    toast.success("Venta registrada correctamente");
    setPagos([]);
    setDniCliente("");
    cargarCarrito();
    cargarProductos();
  };

  // =====================
  // UI
  // =====================
  return (
    <div className="min-h-screen p-6 bg-[#0B1220] text-white space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingCart className="text-blue-400" />
        <h1 className="text-2xl font-bold text-white">
          Registrar venta
        </h1>
      </div>

      <Input
        placeholder="Buscar producto"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-400"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PRODUCTOS */}
        <Card className="bg-[#0F172A] border-slate-800 text-white">
          <CardHeader>
            <CardTitle className="text-white">Productos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[65vh] overflow-y-auto">
            {productos.map((p) => (
              <div
                key={p.id}
                className="flex justify-between items-center p-3 rounded-lg border border-slate-800"
              >
                <div>
                  <p className="text-white">{p.nombre}</p>
                  <div className="text-xs flex gap-2 items-center">
                    <span className="text-blue-400">
                      {p.moneda === "USD" ? "USD" : "$"}{" "}
                      {(tipoPrecio === "venta"
                        ? p.precio
                        : p.precio_revendedor
                      ).toLocaleString("es-AR")}
                    </span>
                    <Badge className="bg-slate-800 text-white">
                      Stock {p.stock}
                    </Badge>
                  </div>
                </div>
                <Button
                  size="icon"
                  className="text-white"
                  onClick={() => agregarProducto(p)}
                  disabled={p.stock <= 0}
                >
                  <Plus size={16} />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* CARRITO */}
        <Card className="lg:col-span-2 bg-[#020617] border-slate-700 text-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-white">Carrito</CardTitle>
            <Button
              variant="destructive"
              size="sm"
              disabled={!carrito.length}
              onClick={limpiarCarrito}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Limpiar
            </Button>
          </CardHeader>

          <CardContent className="space-y-3">
            {carrito.map((i, idx) => (
              <div key={idx} className="flex justify-between text-white">
                <span>
                  {i.nombre} × {i.cantidad}
                </span>
                <span>
                  {i.moneda === "USD" ? "USD" : "$"}{" "}
                  {(i.precio * i.cantidad).toLocaleString("es-AR")}
                </span>
              </div>
            ))}

            <Separator className="bg-slate-700" />

            <p className="font-semibold text-white">Totales</p>
            <div className="flex justify-between text-white">
              <span>ARS</span>
              <span>$ {totales.ARS.toLocaleString("es-AR")}</span>
            </div>
            <div className="flex justify-between text-white">
              <span>USD</span>
              <span>USD {totales.USD}</span>
            </div>

            <Separator className="bg-slate-700" />

            {/* PAGOS */}
            <p className="font-semibold text-white">Pagos</p>

            <div className="grid grid-cols-4 gap-2">
              <Select
                value={nuevoPago.metodo}
                onValueChange={(v) =>
                  setNuevoPago({ ...nuevoPago, metodo: v })
                }
              >
                <SelectTrigger className="bg-slate-900 text-white border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 text-white">
                  {["efectivo", "transferencia", "debito", "credito"].map(
                    (m) => (
                      <SelectItem
                        key={m}
                        value={m}
                        className="text-white"
                      >
                        {m}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>

              <Select
                value={nuevoPago.moneda}
                onValueChange={(v) =>
                  setNuevoPago({
                    ...nuevoPago,
                    moneda: v as "ARS" | "USD",
                  })
                }
              >
                <SelectTrigger className="bg-slate-900 text-white border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 text-white">
                  <SelectItem value="ARS">ARS</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>

              <Input
                type="number"
                value={nuevoPago.monto}
                onChange={(e) =>
                  setNuevoPago({
                    ...nuevoPago,
                    monto: Number(e.target.value),
                  })
                }
                className="bg-slate-900 text-white border-slate-700"
              />

              <Button
                className="text-white"
                onClick={() => {
                  if (nuevoPago.monto <= 0) return;
                  setPagos([...pagos, nuevoPago]);
                  setNuevoPago({ ...nuevoPago, monto: 0 });
                }}
              >
                <Plus />
              </Button>
            </div>

            {pagos.map((p, i) => (
              <div
                key={i}
                className="flex justify-between text-sm text-white"
              >
                <span>{p.metodo}</span>
                <span>
                  {p.moneda === "USD" ? "USD" : "$"} {p.monto}
                </span>
              </div>
            ))}

            <Separator className="bg-slate-700" />

            <Input
              placeholder="DNI cliente"
              value={dniCliente}
              onChange={(e) => setDniCliente(e.target.value)}
              className="bg-slate-900 text-white border-slate-700 placeholder:text-slate-400"
            />

            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              onClick={registrarVenta}
            >
              <CheckCircle className="mr-2" />
              Confirmar venta
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
