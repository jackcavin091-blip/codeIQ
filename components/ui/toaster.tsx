"use client";

import { useEffect, useState } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

let toastListeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

function notify(listeners: ((toasts: Toast[]) => void)[]) {
  listeners.forEach((l) => l([...toasts]));
}

export function toast(message: string, type: ToastType = "info") {
  const id = Math.random().toString(36).slice(2);
  const newToast: Toast = { id, message, type };
  toasts = [...toasts, newToast];
  notify(toastListeners);

  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    notify(toastListeners);
  }, 4000);
}

toast.success = (message: string) => toast(message, "success");
toast.error = (message: string) => toast(message, "error");
toast.info = (message: string) => toast(message, "info");

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    toastListeners.push(setItems);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== setItems);
    };
  }, []);

  function remove(id: string) {
    toasts = toasts.filter((t) => t.id !== id);
    notify(toastListeners);
  }

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-start gap-3 bg-card border border-border rounded-xl p-4 shadow-xl animate-slide-up"
          style={{
            borderColor:
              item.type === "success"
                ? "rgba(34,221,136,0.3)"
                : item.type === "error"
                ? "rgba(239,68,68,0.3)"
                : "rgba(79,142,247,0.3)",
          }}
        >
          {item.type === "success" && (
            <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
          )}
          {item.type === "error" && (
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          )}
          {item.type === "info" && (
            <Info className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          )}
          <p className="text-sm text-white flex-1">{item.message}</p>
          <button
            onClick={() => remove(item.id)}
            className="text-muted hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
