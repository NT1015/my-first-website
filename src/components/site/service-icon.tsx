import { Cable, ClipboardCheck, Gauge, PencilRuler, Warehouse, Wrench } from "lucide-react";
import type { ServiceKey } from "@/lib/services";

const icons = {
  transformerSupply: Warehouse,
  equipmentSupply: Cable,
  consulting: ClipboardCheck,
  engineering: PencilRuler,
  installation: Wrench,
  maintenance: Gauge,
} satisfies Record<ServiceKey, unknown>;

export function ServiceIcon({ name, className = "size-6" }: { name: ServiceKey; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}
