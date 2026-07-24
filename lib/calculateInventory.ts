import {
  InventoryInput,
  InventoryResult,
  InventoryStatus,
} from "@/types/inventory";

import {
  eventAdditionalDays,
  safetyStockDays,
  targetStockDays,
} from "./inventoryOptions";

function roundUp(value: number): number {
  return Math.max(0, Math.ceil(value - 1e-9));
}

export function calculateInventory(
  input: InventoryInput,
): InventoryResult {
  const {
    currentInventory,
    averageMonthlySales90Days,
    previousYearSameMonthSales,
    totalLeadTimeDays,
    minimumOrderQuantity,
    safetyOption,
    eventOption,
    targetOption,
    inboundInventory = 0,
  } = input;

  if (averageMonthlySales90Days <= 0) {
    throw new Error(
      "최근 90일 월평균 판매량은 1개 이상이어야 합니다.",
    );
  }

  if (totalLeadTimeDays < 0) {
    throw new Error(
      "FBA 입고 기간은 0일 이상이어야 합니다.",
    );
  }

  const forecastMonthlySales =
    previousYearSameMonthSales !== undefined
      ? averageMonthlySales90Days * 0.7 +
        previousYearSameMonthSales * 0.3
      : averageMonthlySales90Days;

  const forecastDailySales = forecastMonthlySales / 30;

  const selectedSafetyDays =
    safetyStockDays[safetyOption] +
    eventAdditionalDays[eventOption];

  const selectedTargetDays =
    targetStockDays[targetOption];

  const safetyStockUnits = roundUp(
    forecastDailySales * selectedSafetyDays,
  );

  const reorderPoint = roundUp(
    forecastDailySales *
      (totalLeadTimeDays + selectedSafetyDays),
  );

  const targetTotalInventory = roundUp(
    forecastDailySales *
      (selectedTargetDays + selectedSafetyDays),
  );

  const estimatedInventoryAtArrival = roundUp(
    Math.max(
      0,
      currentInventory -
        forecastDailySales * totalLeadTimeDays +
        inboundInventory,
    ),
  );

  const calculatedOrderQuantity = roundUp(
    Math.max(
      0,
      forecastDailySales * selectedTargetDays -   
      inboundInventory,
    ),
  );

  const finalOrderQuantity =
    calculatedOrderQuantity > 0
      ? Math.max(
          calculatedOrderQuantity,
          minimumOrderQuantity,
        )
      : 0;

  const currentDaysOfInventory =
    currentInventory / forecastDailySales;

  const daysUntilReorder = Math.floor(
    Math.max(
      0,
      (currentInventory - reorderPoint) /
        forecastDailySales,
    ),
  );

  let inventoryStatus: InventoryStatus;

  if (currentDaysOfInventory < totalLeadTimeDays) {
    inventoryStatus = "urgent";
  } else if (currentInventory <= reorderPoint) {
    inventoryStatus = "reorder";
  } else if (currentDaysOfInventory >= 180) {
    inventoryStatus = "aged-risk";
  } else if (currentDaysOfInventory >= 120) {
    inventoryStatus = "overstock";
  } else {
    inventoryStatus = "healthy";
  }

  const warnings: string[] = [];

  if (finalOrderQuantity > calculatedOrderQuantity) {
    warnings.push(
      `MOQ 때문에 계산상 필요 수량보다 ${
        finalOrderQuantity - calculatedOrderQuantity
      }개를 추가 주문하게 됩니다.`,
    );
  }

  if (currentDaysOfInventory < totalLeadTimeDays) {
    warnings.push(
      "현재 재고가 신규 재고 도착 전에 소진될 가능성이 있습니다.",
    );
  }

  const estimatedDaysAfterOrder =
    forecastDailySales > 0
      ? (
          estimatedInventoryAtArrival +
          finalOrderQuantity
        ) / forecastDailySales
      : 0;

  if (estimatedDaysAfterOrder >= 180) {
    warnings.push(
      "권장 발주량을 모두 FBA에 입고하면 180일 이상의 재고가 될 수 있습니다. 일부는 3PL 또는 자체 창고에 보관하는 방안을 검토하세요.",
    );
  } else if (estimatedDaysAfterOrder >= 120) {
    warnings.push(
      "권장 발주량을 모두 FBA에 입고하면 과잉재고가 될 가능성이 있습니다.",
    );
  }

  return {
    forecastMonthlySales,
    forecastDailySales,

    safetyStockDays: selectedSafetyDays,
    safetyStockUnits,

    targetStockDays: selectedTargetDays,
    targetTotalInventory,

    reorderPoint,
    daysUntilReorder,
    currentDaysOfInventory,

    estimatedInventoryAtArrival,
    calculatedOrderQuantity,
    finalOrderQuantity,

    inventoryStatus,
    warnings,
  };
}