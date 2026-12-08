import { Chip } from "@heroui/chip";

import { ProductSpec } from "@/lib/product-specs";

export function ProductSpecs({ specs }: { specs: ProductSpec[] }) {
  if (specs.length === 0) return null;

  return (
    <div className="border border-divider p-4">
      <p className="text-xs font-bold uppercase tracking-widest text-default-400">
        From this product&apos;s listing
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {specs.map((spec) => (
          <Chip
            key={spec.id}
            className="text-[10px] font-semibold uppercase tracking-widest"
            color="primary"
            radius="none"
            size="sm"
            variant="bordered"
          >
            {spec.label}
          </Chip>
        ))}
      </div>
      <dl className="mt-4 flex flex-col gap-3">
        {specs.map((spec) => (
          <div
            key={`${spec.id}-row`}
            className="grid grid-cols-1 gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-3"
          >
            <dt className="text-xs font-bold uppercase tracking-wide text-foreground">
              {spec.label}
            </dt>
            <dd className="text-sm text-default-500 leading-relaxed">
              {spec.detail}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
