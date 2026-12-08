import type { ReactNode } from "react";
import type { QuoteProduct } from "@/lib/quote";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import { QuoteForm } from "@/components/QuoteForm";

interface QuoteRequest {
  id: number;
  product: QuoteProduct;
}

interface QuoteContextValue {
  openQuote: (product: QuoteProduct) => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function useQuote(): QuoteContextValue {
  const value = useContext(QuoteContext);

  if (!value) {
    throw new Error("useQuote must be used within QuoteProvider");
  }

  return value;
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [request, setRequest] = useState<QuoteRequest | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!request || !dialog || dialog.open) return;
    dialog.showModal();
  }, [request]);

  function openQuote(product: QuoteProduct) {
    requestId.current += 1;
    setRequest({ id: requestId.current, product });
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <QuoteContext.Provider value={{ openQuote }}>
      {children}
      {request ? (
        <dialog
          ref={dialogRef}
          aria-labelledby="quote-dialog-title"
          className="quote-dialog"
          onClose={() => setRequest(null)}
        >
          <div className="max-h-[calc(100vh-1.5rem)] overflow-y-auto p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2
                className="text-lg font-bold uppercase tracking-wide text-foreground"
                id="quote-dialog-title"
              >
                Request a quote
              </h2>
              <button
                className="min-h-11 shrink-0 px-2 text-xs font-bold uppercase tracking-widest text-default-400 hover:text-foreground"
                type="button"
                onClick={closeDialog}
              >
                Close
              </button>
            </div>
            <QuoteForm
              key={request.id}
              idPrefix="quote"
              product={request.product}
            />
          </div>
        </dialog>
      ) : null}
    </QuoteContext.Provider>
  );
}
