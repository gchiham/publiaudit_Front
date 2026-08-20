"use client"

import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  pending?: boolean
  destructive?: boolean
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  pending = false,
  destructive = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            "fixed inset-0 z-50 bg-black/30 transition-opacity duration-150",
            "data-ending-style:opacity-0 data-starting-style:opacity-0"
          )}
        />
        <Dialog.Popup
          className={cn(
            "fixed z-50 w-[min(92vw,28rem)] rounded-lg border bg-white text-slate-900 shadow-lg",
            "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
            "transition duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
            "data-ending-style:scale-95 data-starting-style:scale-95"
          )}
        >
          <div className="space-y-2 p-4">
            <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
            <Dialog.Description className="text-sm text-slate-600">{description}</Dialog.Description>
          </div>
          <div className="flex justify-end gap-2 border-t p-4">
            <Dialog.Close render={<Button variant="outline" size="sm" disabled={pending} />}>
              {cancelLabel}
            </Dialog.Close>
            <Button
              variant={destructive ? "destructive" : "default"}
              size="sm"
              disabled={pending}
              onClick={() => {
                onConfirm()
                onOpenChange(false)
              }}
            >
              {pending ? "Aplicando..." : confirmLabel}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
