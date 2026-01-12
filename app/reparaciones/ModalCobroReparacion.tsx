"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  metodo: string;
  setMetodo: (v: string) => void;
  moneda: "ARS" | "USD";
  setMoneda: (v: "ARS" | "USD") => void;
  monto: string;
  setMonto: (v: string) => void;
  onConfirmar: () => void;
};

export default function ModalCobroReparacion({
  open,
  onOpenChange,
  metodo,
  setMetodo,
  moneda,
  setMoneda,
  monto,
  setMonto,
  onConfirmar,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0F172A] border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-white">
            Cobrar reparación
          </DialogTitle>
        </DialogHeader>

        <Select value={metodo} onValueChange={setMetodo}>
          <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
            <SelectValue placeholder="Método de pago" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="efectivo">Efectivo</SelectItem>
            <SelectItem value="debito">Débito</SelectItem>
            <SelectItem value="credito">Crédito</SelectItem>
            <SelectItem value="transferencia">Transferencia</SelectItem>
            <SelectItem value="qr">QR</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={moneda}
          onValueChange={(v) => setMoneda(v as "ARS" | "USD")}
        >
          <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ARS">ARS</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="number"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          className="bg-slate-900 border-slate-700 text-white"
          placeholder="Monto"
        />

        <DialogFooter>
          <Button onClick={onConfirmar}>
            Confirmar cobro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
