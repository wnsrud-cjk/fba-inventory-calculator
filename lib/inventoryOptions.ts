import {
  EventOption,
  SafetyOption,
  TargetOption,
} from "@/types/inventory";

export const safetyStockDays: Record<SafetyOption, number> = {
  domestic: 10,
  "local-3pl": 15,
  air: 18,
  ocean: 25,
  "high-variability": 38,
};

export const eventAdditionalDays: Record<EventOption, number> = {
  none: 0,
  "small-event": 7,
  "large-event": 15,
};

export const targetStockDays: Record<TargetOption, number> = {
  "fast-restock": 38,
  "us-3pl": 53,
  "direct-fba": 75,
  seasonal: 105,
};