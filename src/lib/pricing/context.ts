import type { Channel, SupplierOffer, WorkspaceSettings } from "@/lib/data/types";
import { computeUnitCost, type SaleInputs, type TaxInputs, type UnitCost } from "./engine";

export function taxFromSettings(s: WorkspaceSettings): TaxInputs {
  return { vatRegime: s.vat_regime, vatRateBp: s.vat_rate_bp, socialRateBp: s.social_rate_bp };
}

export function saleDefaults(s: WorkspaceSettings, channel: Channel | null | undefined): Omit<SaleInputs, "salePrice"> {
  return {
    platformFeeBp: channel?.fee_bp ?? 0,
    platformFeeFixed: channel?.fee_fixed_cents ?? 0,
    packaging: s.default_packaging_cents,
    outboundShipping: 0,
    returnRateBp: s.default_return_rate_bp,
    returnCost: s.default_return_cost_cents,
  };
}

export function unitCostFromOffer(o: SupplierOffer): UnitCost {
  return computeUnitCost({
    unitPrice: o.unit_price_cents,
    quantity: o.quantity,
    inboundShipping: o.inbound_shipping_cents,
    customsDutyPerUnit: o.customs_duty_cents,
    otherSourcingCosts: o.other_costs_cents,
  });
}
