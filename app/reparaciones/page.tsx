"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus, MessageCircle } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import ModalNuevaReparacion from "./ModalNuevaReparacion";
import ModalCobroReparacion from "./ModalCobroReparacion";

const API = process.env.NEXT_PUBLIC_API_URL!;

const LOGO_URL =
  "https://res.cloudinary.com/df3cwd4ty/image/upload/v1767797082/productos/sipbukli6wou2mpcmhra.png";

const ESTADOS = ["ingresado", "en_reparacion", "listo", "retirado"] as const;

type Reparacion = {
  id: number;
  cliente: string;
  dni: string | null;
  telefono: string | null;
  equipo: string;
  imei: string | null;
  reparacion: string;
  precio: number;
  estado: string;
  cobrada: boolean;
};

export default function ReparacionesPage() {
  const [reparaciones, setReparaciones] = useState<Reparacion[]>([]);
  const [estadoFiltro, setEstadoFiltro] = useState("todos");

  const [modalNueva, setModalNueva] = useState(false);
  const [modalCobro, setModalCobro] = useState(false);

  const [repActual, setRepActual] = useState<Reparacion | null>(null);
  const [metodo, setMetodo] = useState("");
  const [moneda, setMoneda] = useState<"ARS" | "USD">("ARS");
  const [monto, setMonto] = useState("");

  const [form, setForm] = useState({
    cliente: "",
    dni: "",
    telefono: "",
    equipo: "",
    imei: "",
    reparacion: "",
    precio: "",
  });

  const cargar = async () => {
    const url =
      estadoFiltro === "todos"
        ? `${API}/reparaciones`
        : `${API}/reparaciones?estado=${estadoFiltro}`;

    const res = await fetch(url, { credentials: "include" });
    if (res.ok) setReparaciones(await res.json());
  };

  useEffect(() => {
    cargar();
  }, [estadoFiltro]);

  const cambiarEstado = async (r: Reparacion, nuevo: string) => {
    if (nuevo === "retirado" && !r.cobrada) {
      setRepActual(r);
      setMonto(r.precio.toString());
      setModalCobro(true);
      return;
    }

    await fetch(`${API}/reparaciones/${r.id}/estado`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevo }),
    });

    cargar();
  };

  const cobrar = async () => {
    if (!repActual || !metodo || !monto) {
      toast.error("Completá todos los campos");
      return;
    }

    await fetch(`${API}/reparaciones/${repActual.id}/cobrar`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        metodo,
        moneda,
        monto: Number(monto),
      }),
    });

    toast.success("Reparación cobrada");
    setModalCobro(false);
    setMetodo("");
    setMonto("");
    cargar();
  };

  const crear = async () => {
    await fetch(`${API}/reparaciones`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    toast.success("Reparación cargada");
    setModalNueva(false);
    setForm({
      cliente: "",
      dni: "",
      telefono: "",
      equipo: "",
      imei: "",
      reparacion: "",
      precio: "",
    });
    cargar();
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar esta reparación?")) return;
    await fetch(`${API}/reparaciones/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    toast.success("Reparación eliminada");
    cargar();
  };

  // ===============================
  // 📲 ENVIAR COMPROBANTE WHATSAPP
  // ===============================
  const enviarWhatsApp = (r: Reparacion) => {
    if (!r.telefono) {
      toast.error("La reparación no tiene teléfono cargado");
      return;
    }

    const telefono = r.telefono.replace(/\D/g, "");

    const mensaje = `
🧾 *COMPROBANTE DE REPARACIÓN*

👤 Cliente: ${r.cliente}
📱 Equipo: ${r.equipo}
🛠 Reparación: ${r.reparacion}
💰 Importe: $${r.precio.toLocaleString("es-AR")}
📌 Estado: ${r.estado.toUpperCase()}

Gracias por confiar en nosotros.
Ante cualquier consulta, quedamos a disposición.
`;

    const url = `https://wa.me/54${telefono}?text=${encodeURIComponent(
      `${mensaje}\n\n${LOGO_URL}`
    )}`;

    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-white p-6 space-y-6">
      <Card className="bg-[#0F172A] border-slate-800 text-white">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle className="text-white">
            Reparaciones
          </CardTitle>
          <Button onClick={() => setModalNueva(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva
          </Button>
        </CardHeader>

        <CardContent>
          <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
            <SelectTrigger className="w-60 bg-slate-900 border-slate-700 text-white mb-4">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 text-white">
              <SelectItem value="todos" className="text-white">
                Todos
              </SelectItem>
              {ESTADOS.map((e) => (
                <SelectItem
                  key={e}
                  value={e}
                  className="text-white"
                >
                  {e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-white">
                  Cliente
                </TableHead>
                <TableHead className="text-white">
                  Equipo
                </TableHead>
                <TableHead className="text-white">
                  Reparación
                </TableHead>
                <TableHead className="text-white">
                  Precio
                </TableHead>
                <TableHead className="text-white">
                  Estado
                </TableHead>
                <TableHead className="text-white">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {reparaciones.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="text-white">
                    <div className="font-semibold">
                      {r.cliente}
                    </div>
                    <div className="text-xs text-white/70">
                      {r.telefono}{" "}
                      {r.dni && `• DNI ${r.dni}`}
                    </div>
                  </TableCell>
                  <TableCell className="text-white">
                    {r.equipo}
                  </TableCell>
                  <TableCell className="text-white">
                    {r.reparacion}
                  </TableCell>
                  <TableCell className="text-white">
                    ${r.precio.toLocaleString("es-AR")}
                  </TableCell>
                  <TableCell className="text-white space-y-1">
                    <Select
                      value={r.estado}
                      onValueChange={(v) =>
                        cambiarEstado(r, v)
                      }
                    >
                      <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 text-white">
                        {ESTADOS.map((e) => (
                          <SelectItem
                            key={e}
                            value={e}
                            className="text-white"
                          >
                            {e}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {r.cobrada && (
                      <Badge className="bg-green-600 text-white">
                        Cobrada
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="flex gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="border-green-600 text-green-500 hover:bg-green-600/20"
                      onClick={() => enviarWhatsApp(r)}
                    >
                      <MessageCircle size={16} />
                    </Button>

                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => eliminar(r.id)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ModalNuevaReparacion
        open={modalNueva}
        onOpenChange={setModalNueva}
        form={form}
        setForm={setForm}
        onGuardar={crear}
      />

      <ModalCobroReparacion
        open={modalCobro}
        onOpenChange={setModalCobro}
        metodo={metodo}
        setMetodo={setMetodo}
        moneda={moneda}
        setMoneda={setMoneda}
        monto={monto}
        setMonto={setMonto}
        onConfirmar={cobrar}
      />
    </div>
  );
}
