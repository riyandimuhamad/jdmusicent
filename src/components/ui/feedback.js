"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

/**
 * Toasts and dialogs that match the site, in place of the browser's alert/confirm/prompt.
 * Call from anywhere on the client:
 *   toast.success("Tersimpan"); toast.error(e.message);
 *   if (await confirmDialog({ title, message, confirmLabel, tone: "danger" })) ...
 *   const value = await promptDialog({ title, label, defaultValue, type: "date" }); // null = batal
 * <FeedbackHost /> must be mounted once in the layout.
 */
let state = { toasts: [], dialog: null };
const listeners = new Set();
const emit = (next) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l) => (listeners.add(l), () => listeners.delete(l));
const SERVER_STATE = { toasts: [], dialog: null };

let seq = 0;
let dialogSeq = 0;
function push(type, message, ms) {
  const id = ++seq;
  emit({ toasts: [...state.toasts, { id, type, message: String(message || "") }].slice(-4) });
  setTimeout(() => dismiss(id), ms);
  return id;
}
function dismiss(id) {
  emit({ toasts: state.toasts.filter((t) => t.id !== id) });
}

export const toast = {
  success: (m) => push("success", m, 3500),
  info: (m) => push("info", m, 4500),
  error: (m) => push("error", m || "Terjadi kesalahan. Coba lagi.", 6000),
};

function openDialog(kind, opts) {
  return new Promise((resolve) => {
    // A dialog that is still open is cancelled rather than stacked.
    state.dialog?.resolve(kind === "prompt" ? null : false);
    emit({ dialog: { kind, ...opts, id: ++dialogSeq, resolve } });
  });
}

export const confirmDialog = (opts) => openDialog("confirm", opts);
export const promptDialog = (opts) => openDialog("prompt", opts);

const TOAST_STYLE = {
  success: { Icon: CheckCircle2, cls: "border-emerald-200 text-emerald-800", icon: "text-emerald-700" },
  info: { Icon: Info, cls: "border-line text-ink", icon: "text-navy" },
  error: { Icon: XCircle, cls: "border-red-200 text-red-800", icon: "text-red-700" },
};

function Dialog({ dialog }) {
  const [value, setValue] = useState(dialog.defaultValue ?? "");
  const firstRef = useRef(null);
  const formRef = useRef(null);
  const isPrompt = dialog.kind === "prompt";
  const danger = dialog.tone === "danger";

  const close = (result) => {
    emit({ dialog: null });
    dialog.resolve(result);
  };
  const cancel = () => close(isPrompt ? null : false);
  const ok = () => close(isPrompt ? value : true);

  useEffect(() => {
    const prev = document.activeElement;
    firstRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") cancel();
      // Keep Tab inside the dialog while it is open.
      if (e.key === "Tab" && formRef.current) {
        const items = [...formRef.current.querySelectorAll("button, input, select, textarea, a[href]")].filter((el) => !el.disabled);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 p-4 backdrop-blur-[2px] sm:items-center" onMouseDown={cancel}>
      <form
        ref={formRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="jd-dialog-title"
        aria-describedby={dialog.message ? "jd-dialog-msg" : undefined}
        className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-xl"
        onMouseDown={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          ok();
        }}
      >
        <div className="flex items-start gap-3">
          {danger && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id="jd-dialog-title" className="font-serif text-xl font-medium text-ink">
              {dialog.title || (isPrompt ? "Isi data" : "Lanjutkan?")}
            </h2>
            {dialog.message && (
              <p id="jd-dialog-msg" className="mt-1.5 text-sm leading-relaxed text-stone">
                {dialog.message}
              </p>
            )}
          </div>
        </div>

        {isPrompt && (
          <label className="mt-5 block">
            {dialog.label && <span className="mb-1.5 block text-xs font-medium text-stone">{dialog.label}</span>}
            <input
              ref={firstRef}
              type={dialog.type || "text"}
              value={value}
              placeholder={dialog.placeholder}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-xl border border-line bg-ivory/40 px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brass focus:bg-white"
            />
            {dialog.hint && <span className="mt-1.5 block text-xs text-stone">{dialog.hint}</span>}
          </label>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={cancel}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ivory"
          >
            {dialog.cancelLabel || "Batal"}
          </button>
          <button
            ref={isPrompt ? undefined : firstRef}
            type="submit"
            className={`rounded-full px-5 py-2.5 text-sm font-medium text-white transition-colors ${
              danger ? "bg-red-700 hover:bg-red-800" : "bg-navy hover:bg-navy-soft"
            }`}
          >
            {dialog.confirmLabel || (isPrompt ? "Simpan" : "Ya, lanjutkan")}
          </button>
        </div>
      </form>
    </div>
  );
}

export function FeedbackHost() {
  const { toasts, dialog } = useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const { Icon, cls, icon } = TOAST_STYLE[t.type];
          return (
            <div
              key={t.id}
              className={`jd-rise pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white px-4 py-3 text-sm shadow-lg ${cls}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} aria-hidden="true" />
              <p className="min-w-0 flex-1 leading-relaxed">{t.message}</p>
              <button type="button" onClick={() => dismiss(t.id)} className="text-stone hover:text-ink" aria-label="Tutup pesan">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
      {dialog && <Dialog key={dialog.id} dialog={dialog} />}
    </>
  );
}
