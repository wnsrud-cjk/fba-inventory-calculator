"use client";

import { FormEvent, useRef, useState } from "react";
import { calculateInventory } from "@/lib/calculateInventory";
import {
  EventOption,
  InventoryInput,
  InventoryResult,
  SafetyOption,
  TargetOption,
} from "@/types/inventory";

const initialInput: InventoryInput = {
  currentInventory: 0,
  averageMonthlySales90Days: 0,
  totalLeadTimeDays: 60,
  minimumOrderQuantity: 1,
  safetyOption: "ocean",
  eventOption: "none",
  targetOption: "direct-fba",
  inboundInventory: 0,
};

const safetyOptions: Array<{
  value: SafetyOption;
  title: string;
  description: string;
}> = [
  {
    value: "domestic",
    title: "국내 공급, 1주 내 보충",
    description: "안전재고 10일 적용",
  },
  {
    value: "local-3pl",
    title: "현지 3PL에서 FBA 보충",
    description: "안전재고 15일 적용",
  },
  {
    value: "air",
    title: "해외 항공운송",
    description: "안전재고 18일 적용",
  },
  {
    value: "ocean",
    title: "해외 해상운송",
    description: "안전재고 25일 적용",
  },
  {
    value: "high-variability",
    title: "생산·운송 변동이 큼",
    description: "안전재고 38일 적용",
  },
];

const eventOptions: Array<{
  value: EventOption;
  title: string;
  description: string;
}> = [
  {
    value: "none",
    title: "예정 없음",
    description: "추가 안전재고 없음",
  },
  {
    value: "small-event",
    title: "소규모 행사 예정",
    description: "안전재고 7일 추가",
  },
  {
    value: "large-event",
    title: "대규모 행사 또는 성수기",
    description: "안전재고 15일 추가",
  },
];

const targetOptions: Array<{
  value: TargetOption;
  title: string;
  description: string;
}> = [
  {
    value: "fast-restock",
    title: "국내·현지에서 빠르게 보충",
    description: "목표 운영재고 38일",
  },
  {
    value: "us-3pl",
    title: "미국 3PL에서 FBA 보충",
    description: "목표 운영재고 53일",
  },
  {
    value: "direct-fba",
    title: "해외에서 FBA로 직접 운송",
    description: "목표 운영재고 75일",
  },
  {
    value: "seasonal",
    title: "공급 변동이 크거나 성수기 준비",
    description: "목표 운영재고 105일",
  },
];

const statusText = {
  urgent: {
    title: "품절 위험",
    message:
      "신규 재고가 도착하기 전에 현재 재고가 소진될 가능성이 있습니다.",
  },
  reorder: {
    title: "발주 필요",
    message:
      "현재 재고가 발주 시작 기준 이하입니다. 발주를 시작하세요.",
  },
  healthy: {
    title: "적정 재고",
    message: "현재 재고 수준은 비교적 안정적입니다.",
  },
  overstock: {
    title: "과잉재고 주의",
    message: "추가 FBA 입고 전에 판매 추이를 다시 확인하세요.",
  },
  "aged-risk": {
    title: "장기재고 위험",
    message: "신규 발주보다 기존 재고 소진을 우선해야 합니다.",
  },
};

export default function InventoryForm() {
  const [input, setInput] =
    useState<InventoryInput>(initialInput);

  const [result, setResult] =
    useState<InventoryResult | null>(null);

  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const resultRef = useRef<HTMLElement | null>(null);

  function updateNumber(
    field: keyof InventoryInput,
    value: string,
  ) {
    setInput((previous) => ({
      ...previous,
      [field]: Math.max(0, Number(value) || 0),
    }));
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      const calculation = calculateInventory(input);

      setError("");
      setResult(null);
      setIsAnalyzing(true);

      window.setTimeout(() => {
        setResult(calculation);
        setIsAnalyzing(false);

        window.setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 100);
      }, 2200);
    } catch (caughtError) {
      setResult(null);
      setIsAnalyzing(false);

      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "계산 중 오류가 발생했습니다.",
      );
    }
  }

  const currentStatus = result
    ? statusText[result.inventoryStatus]
    : null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10 text-slate-900">
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />

      <div className="pointer-events-none absolute -right-20 top-80 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="pointer-events-none absolute bottom-20 left-1/3 h-64 w-64 rounded-full bg-cyan-100/50 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur">
            <span>📦</span>
            FBA 재고 보충 계산기
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">
            재고를 언제, 얼마나
            <br className="hidden md:block" />
            보충해야 할까요?
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            판매량과 공급 조건을 입력하면 발주 시작 시점과
            권장 발주량을 자동으로 계산합니다.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-xl shadow-slate-200/40 backdrop-blur md:p-8">
            <StepHeader
              number="01"
              title="판매 데이터"
              description="현재 재고와 최근 판매 흐름을 입력해 주세요."
            />

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <NumberField
                label="현재 판매 가능한 재고"
                value={input.currentInventory}
                unit="개"
                helpText="현재 FBA 또는 창고에서 판매 가능한 수량"
                onChange={(value) =>
                  updateNumber("currentInventory", value)
                }
              />

              <NumberField
                label="최근 90일 월평균 판매량"
                value={input.averageMonthlySales90Days}
                unit="개"
                helpText="최근 90일 총판매량을 3으로 나눈 값"
                onChange={(value) =>
                  updateNumber(
                    "averageMonthlySales90Days",
                    value,
                  )
                }
              />

              <NumberField
                label="작년 같은 달 판매량"
                value={
                  input.previousYearSameMonthSales ?? 0
                }
                unit="개"
                optional
                helpText="계절성 반영용이며, 데이터가 없으면 0"
                onChange={(value) =>
                  setInput((previous) => ({
                    ...previous,
                    previousYearSameMonthSales:
                      value === ""
                        ? undefined
                        : Math.max(0, Number(value)),
                  }))
                }
              />

              <NumberField
                label="현재 발주·배송 중인 재고"
                value={input.inboundInventory ?? 0}
                unit="개"
                optional
                helpText="생산 중, 운송 중 또는 입고 처리 중인 수량"
                onChange={(value) =>
                  updateNumber("inboundInventory", value)
                }
              />
            </div>
          </section>

          <section className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-xl shadow-slate-200/40 backdrop-blur md:p-8">
            <StepHeader
              number="02"
              title="공급 조건"
              description="제품 발주와 FBA 입고에 필요한 조건입니다."
            />

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <NumberField
                label="발주부터 FBA 판매 가능까지"
                value={input.totalLeadTimeDays}
                unit="일"
                helpText="생산·운송·통관·FBA 입고 처리 기간의 합계"
                onChange={(value) =>
                  updateNumber(
                    "totalLeadTimeDays",
                    value,
                  )
                }
              />

              <NumberField
                label="최소 발주수량 MOQ"
                value={input.minimumOrderQuantity}
                unit="개"
                helpText="MOQ가 없다면 1개로 입력"
                onChange={(value) =>
                  updateNumber(
                    "minimumOrderQuantity",
                    value,
                  )
                }
              />
            </div>
          </section>

          <section className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-xl shadow-slate-200/40 backdrop-blur md:p-8">
            <StepHeader
              number="03"
              title="운영 기준"
              description="현재 기업의 공급 및 재고 운영 환경을 선택하세요."
            />

            <div className="mt-7 space-y-9">
              <div>
                <h3 className="font-bold text-slate-900">
                  공급 환경을 선택해 주세요
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  선택한 환경에 따라 안전재고 일수가
                  자동 적용됩니다.
                </p>

                <div className="mt-4">
                  <RadioCardGroup
                    value={input.safetyOption}
                    options={safetyOptions}
                    onChange={(value) =>
                      setInput((previous) => ({
                        ...previous,
                        safetyOption: value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  앞으로 3개월 내 행사 계획이 있나요?
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  성수기와 프로모션에 대비한 추가 재고를
                  반영합니다.
                </p>

                <div className="mt-4">
                  <RadioCardGroup
                    value={input.eventOption}
                    options={eventOptions}
                    onChange={(value) =>
                      setInput((previous) => ({
                        ...previous,
                        eventOption: value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  재고 운영 방식을 선택해 주세요
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  새 재고 도착 후 확보할 목표 재고기간을
                  설정합니다.
                </p>

                <div className="mt-4">
                  <RadioCardGroup
                    value={input.targetOption}
                    options={targetOptions}
                    onChange={(value) =>
                      setInput((previous) => ({
                        ...previous,
                        targetOption: value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={isAnalyzing}
            className={[
              "group relative w-full overflow-hidden rounded-2xl px-6 py-5",
              "text-lg font-bold text-white",
              "bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800",
              "shadow-xl shadow-blue-900/20",
              "transition-all duration-200",
              "hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/25",
              "active:translate-y-0 active:scale-[0.98]",
              "disabled:cursor-wait disabled:opacity-80",
            ].join(" ")}
          >
            <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />

            <span className="relative flex items-center justify-center gap-3">
              {isAnalyzing ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  재고 흐름 분석 중...
                </>
              ) : (
                <>
                  <span>재고 분석하기</span>
                  <span className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </span>
          </button>

          {error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm">
              {error}
            </p>
          )}

          {isAnalyzing && <LoadingJourney />}
        </form>

        {result && currentStatus && (
          <section
            ref={resultRef}
            className="result-reveal mt-10 scroll-mt-6 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-2xl shadow-slate-300/40 backdrop-blur md:p-8"
          >
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  재고 상태
                </p>

                <h2 className="mt-1 text-3xl font-bold">
                  {currentStatus.title}
                </h2>

                <p className="mt-2 text-slate-600">
                  {currentStatus.message}
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                <span>✓</span>
                분석 완료
              </div>
            </div>

            <div className="mt-7 rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 md:p-8">
              <p className="text-sm font-semibold text-blue-700">
                핵심 권장 결과
              </p>

              <h3 className="mt-3 text-2xl font-bold leading-tight text-slate-950 md:text-3xl">
                현재 재고가{" "}
                <strong className="text-blue-700">
                  {result.reorderPoint}개 이하
                </strong>{" "}
                로 내려가면 발주를 시작하세요.
              </h3>

              <div className="mt-5 space-y-3 text-base leading-7 text-slate-700 md:text-lg">
                <p>
                  현재 판매 추세가 유지되면 약{" "}
                  <strong className="text-slate-950">
                    {result.daysUntilReorder}일 후
                  </strong>{" "}
                  발주 시점에 도달할 것으로 예상됩니다.
                </p>

                <p>
                  해당 시점의 권장 발주량은{" "}
                  <strong className="text-blue-700">
                    {result.calculatedOrderQuantity}개
                  </strong>
                  이며, MOQ를 반영한 최종 권장 발주량은{" "}
                  <strong className="text-blue-700">
                    {result.finalOrderQuantity}개
                  </strong>
                  입니다.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <ResultCard
                icon="📍"
                label="발주 시작 기준 재고"
                value={`${result.reorderPoint}개`}
              />

              <ResultCard
                icon="📦"
                label="재주문 시점 권장 발주량"
                value={`${result.calculatedOrderQuantity}개`}
              />

              <ResultCard
                icon="✅"
                label="MOQ 반영 최종 권장 발주량"
                value={`${result.finalOrderQuantity}개`}
              />
            </div>

            <div className="mt-8">
              <h3 className="font-bold text-slate-900">
                상세 분석 결과
              </h3>

              <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                <DetailRow
                  label="예상 월판매량"
                  value={`${result.forecastMonthlySales.toFixed(
                    1,
                  )}개`}
                />

                <DetailRow
                  label="예상 일판매량"
                  value={`${result.forecastDailySales.toFixed(
                    1,
                  )}개`}
                />

                <DetailRow
                  label="현재 재고로 판매 가능한 기간"
                  value={`${Math.floor(
                    result.currentDaysOfInventory,
                  )}일`}
                />

                <DetailRow
                  label="안전재고"
                  value={`${result.safetyStockDays}일 · ${result.safetyStockUnits}개`}
                />

                <DetailRow
                  label="목표 운영재고 기간"
                  value={`${result.targetStockDays}일`}
                />

                <DetailRow
                  label="재고 도착 후 목표 총수량"
                  value={`${result.targetTotalInventory}개`}
                />

                <DetailRow
                  label="새 재고 도착 시 예상 잔여수량"
                  value={`${result.estimatedInventoryAtArrival}개`}
                />
              </div>
            </div>

            {result.warnings.length > 0 && (
              <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="flex items-center gap-2 font-bold text-amber-900">
                  <span>⚠️</span>
                  확인이 필요한 사항
                </h3>

                <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900">
                  {result.warnings.map((warning) => (
                    <li key={warning}>• {warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function StepHeader({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white shadow-md">
        {number}
      </div>

      <div>
        <h2 className="text-xl font-bold">{title}</h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

type NumberFieldProps = {
  label: string;
  value: number;
  unit: string;
  optional?: boolean;
  helpText?: string;
  onChange: (value: string) => void;
};

function NumberField({
  label,
  value,
  unit,
  optional = false,
  helpText,
  onChange,
}: NumberFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block font-semibold text-slate-800">
        {label}

        {optional && (
          <span className="ml-2 text-sm font-normal text-slate-400">
            선택
          </span>
        )}
      </span>

      <div className="flex items-center rounded-2xl border border-slate-300 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
        <input
          type="number"
          min="0"
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="w-full bg-transparent py-4 text-lg font-semibold outline-none"
        />

        <span className="font-medium text-slate-500">
          {unit}
        </span>
      </div>

      {helpText && (
        <span className="mt-2 block text-xs leading-5 text-slate-400">
          {helpText}
        </span>
      )}
    </label>
  );
}

type RadioOption<T extends string> = {
  value: T;
  title: string;
  description: string;
};

type RadioCardGroupProps<T extends string> = {
  value: T;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
};

function RadioCardGroup<T extends string>({
  value,
  options,
  onChange,
}: RadioCardGroupProps<T>) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={[
              "relative rounded-2xl border p-4 text-left",
              "transition-all duration-200",
              "hover:-translate-y-0.5 hover:shadow-md",
              "active:translate-y-0 active:scale-[0.99]",
              selected
                ? "border-blue-600 bg-blue-50 shadow-md shadow-blue-100"
                : "border-slate-200 bg-white hover:border-blue-300",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <strong className="block text-slate-900">
                  {option.title}
                </strong>

                <span className="mt-1 block text-sm text-slate-500">
                  {option.description}
                </span>
              </div>

              <span
                className={[
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                  selected
                    ? "border-blue-600 bg-blue-600 text-xs text-white"
                    : "border-slate-300 bg-white",
                ].join(" ")}
              >
                {selected ? "✓" : ""}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function ResultCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg">
      <div className="flex items-center gap-2">
        <span>{icon}</span>
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-4 transition hover:border-blue-200 hover:bg-blue-50/30">
      <span className="text-slate-500">{label}</span>
      <strong className="text-slate-950">{value}</strong>
    </div>
  );
}

function LoadingJourney() {
  return (
    <section className="loading-reveal overflow-hidden rounded-3xl border border-blue-100 bg-white/90 p-8 shadow-xl shadow-blue-100/50 backdrop-blur">
      <div className="text-center">
        <p className="text-sm font-semibold text-blue-700">
          재고 데이터를 분석하고 있습니다
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-950">
          최적의 발주 시점과 수량을 계산 중입니다
        </h2>

        <p className="mt-2 text-slate-500">
          판매 속도, 공급 기간, 안전재고와 MOQ를
          반영합니다.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-2xl">
        <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
          <div className="text-center">
            <div className="text-3xl">🏭</div>
            <p className="mt-2">공급지</p>
          </div>

          <div className="text-center">
            <div className="text-3xl">🌎</div>
            <p className="mt-2">국제운송</p>
          </div>

          <div className="text-center">
            <div className="text-3xl">🏢</div>
            <p className="mt-2">FBA 입고</p>
          </div>
        </div>

        <div className="relative mt-5 h-16">
          <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-slate-200">
            <div className="loading-progress h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600" />
          </div>

          <div className="moving-box absolute top-1/2 z-10 -translate-y-1/2 text-4xl drop-shadow-lg">
            📦
          </div>
        </div>

        <div className="mt-5 flex justify-center gap-2">
          <span className="loading-dot h-2.5 w-2.5 rounded-full bg-blue-600" />
          <span className="loading-dot h-2.5 w-2.5 rounded-full bg-blue-600" />
          <span className="loading-dot h-2.5 w-2.5 rounded-full bg-blue-600" />
        </div>
      </div>
    </section>
  );
}