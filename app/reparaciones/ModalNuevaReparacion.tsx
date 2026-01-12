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

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  form: any;
  setForm: (v: any) => void;
  onGuardar: () => void;
};

export default function ModalNuevaReparacion({
  open,
  onOpenChange,
  form,
  setForm,
  onGuardar,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0F172A] border-slate-800 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">
            Nueva reparación
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(form).map(([k, v]) => (
            <Input
              key={k}
              placeholder={k.toUpperCase()}
              value={v as string}
              onChange={(e) =>
                setForm({ ...form, [k]: e.target.value })
              }
              className="bg-slate-900 border-slate-700 text-white placeholder:text-white/50"
            />
          ))}
        </div>

        <DialogFooter>
          <Button onClick={onGuardar}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
