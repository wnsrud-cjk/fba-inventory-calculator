export type SafetyOption =
  | "domestic"
  | "local-3pl"
  | "air"
  | "ocean"
  | "high-variability";

export type EventOption =
  | "none"
  | "small-event"
  | "large-event";

export type TargetOption =
  | "fast-restock"
  | "us-3pl"
  | "direct-fba"
  | "seasonal";

export type InventoryInput = {
  currentInventory: number;
  averageMonthlySales90Days: number;
  previousYearSameMonthSales?: number;

  totalLeadTimeDays: number;
  minimumOrderQuantity: number;

  safetyOption: SafetyOption;
  eventOption: EventOption;
  targetOption: TargetOption;

  inboundInventory?: number;
};

export type InventoryStatus =
  | "urgent"
  | "reorder"
  | "healthy"
  | "overstock"
  | "aged-risk";

export type InventoryResult = {
  forecastMonthlySales: number;
  forecastDailySales: number;

  safetyStockDays: number;
  safetyStockUnits: number;

  targetStockDays: number;
  targetTotalInventory: number;

  reorderPoint: number;
  daysUntilReorder: number;
  currentDaysOfInventory: number;

  estimatedInventoryAtArrival: number;
  calculatedOrderQuantity: number;
  finalOrderQuantity: number;

  inventoryStatus: InventoryStatus;
  warnings: string[];
};