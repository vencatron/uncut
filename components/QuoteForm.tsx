import type { FormEvent } from "react";

import { useState } from "react";
import { Button } from "@heroui/button";

import { siteConfig } from "@/config/site";
import { QuoteProduct } from "@/lib/quote";

const fieldClass =
  "w-full border border-divider bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-primary";

const labelClass =
  "block text-xs font-bold uppercase tracking-widest text-default-400 mb-2";

export function QuoteForm({
  idPrefix,
  product,
}: {
  idPrefix: string;
  product?: QuoteProduct | null;
}) {
  const quantityDefault =
    product?.quantity && product.quantity > 0
      ? String(product.quantity)
      : undefined;
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = {
      name: String(data.get("name") || ""),
      company: String(data.get("company") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      quantity: String(data.get("quantity") || ""),
      message: String(data.get("message") || ""),
      productTitle: String(data.get("productTitle") || ""),
      productHandle: String(data.get("productHandle") || ""),
      variant: String(data.get("variant") || ""),
      sku: String(data.get("sku") || ""),
    };

    setSending(true);
    setError(null);
    setSent(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (response.status === 503) {
        setError(
          `This form cannot send mail yet. Email ${siteConfig.email} and it will reach us.`,
        );

        return;
      }

      if (!response.ok) {
        setError(
          payload?.error ||
            `We couldn't send that. Email ${siteConfig.email} directly.`,
        );

        return;
      }

      setSent(true);
      event.currentTarget.reset();
    } catch {
      setError(`We couldn't send that. Email ${siteConfig.email} directly.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      {product ? (
        <div className="border border-divider bg-default-100 px-3 py-3 text-sm">
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-default-400">
            Product
          </p>
          <p className="font-bold uppercase tracking-wide text-foreground">
            {product.title}
          </p>
          <p className="mt-1 text-default-500">Handle: {product.handle}</p>
          {product.variant ? (
            <p className="text-default-500">Variant: {product.variant}</p>
          ) : null}
          {product.sku ? (
            <p className="text-default-500">SKU: {product.sku}</p>
          ) : null}
          <input name="productTitle" type="hidden" value={product.title} />
          <input name="productHandle" type="hidden" value={product.handle} />
          <input name="variant" type="hidden" value={product.variant ?? ""} />
          <input name="sku" type="hidden" value={product.sku ?? ""} />
        </div>
      ) : null}

      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-name`}>
          Name
        </label>
        <input
          required
          autoComplete="name"
          className={fieldClass}
          id={`${idPrefix}-name`}
          name="name"
          type="text"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-company`}>
          Company
        </label>
        <input
          autoComplete="organization"
          className={fieldClass}
          id={`${idPrefix}-company`}
          name="company"
          required={Boolean(product)}
          type="text"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-email`}>
          Email
        </label>
        <input
          required
          autoComplete="email"
          className={fieldClass}
          id={`${idPrefix}-email`}
          name="email"
          type="email"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-phone`}>
          Phone (optional)
        </label>
        <input
          autoComplete="tel"
          className={fieldClass}
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-quantity`}>
          {product ? "Quantity" : "Quantity (optional)"}
        </label>
        <input
          className={fieldClass}
          defaultValue={quantityDefault}
          id={`${idPrefix}-quantity`}
          inputMode="numeric"
          min={1}
          name="quantity"
          required={Boolean(product)}
          type="number"
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-message`}>
          Message
        </label>
        <textarea
          required
          className={`${fieldClass} min-h-32`}
          id={`${idPrefix}-message`}
          name="message"
        />
      </div>
      <Button
        className="font-semibold uppercase tracking-wider"
        color="primary"
        isDisabled={sending}
        isLoading={sending}
        radius="none"
        size="lg"
        type="submit"
      >
        {product ? "Request a Quote" : "Send message"}
      </Button>
      {sent ? (
        <p className="text-sm text-primary">
          Sent to {siteConfig.email}. We&apos;ll reply to the address you
          entered.
        </p>
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <p className="text-xs text-default-400">
        Delivered to {siteConfig.email}.
      </p>
    </form>
  );
}
