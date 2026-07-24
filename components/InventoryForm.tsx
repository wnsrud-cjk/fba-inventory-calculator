"use client";

import {
  FormEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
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
  previousYearSameMonthSales: 0,
  inboundInventory: 0,
  totalLeadTimeDays: 60,
  minimumOrderQuantity: 1,
  safetyOption: "ocean",
  eventOption: "none",
  targetOption: "direct-fba",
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
    message:
      "추가 FBA 입고 전에 판매 추이를 다시 확인하세요.",
  },
  "aged-risk": {
    title: "장기재고 위험",
    message:
      "신규 발주보다 기존 재고 소진을 우선해야 합니다.",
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
  const analysisTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (analysisTimerRef.current !== null) {
        window.clearTimeout(analysisTimerRef.current);
      }

      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  function updateNumber(
    field: keyof InventoryInput,
    value: string,
  ) {
    setInput((previous) => ({
      ...previous,
      [field]:
        value === ""
          ? 0
          : Math.max(0, Number(value) || 0),
    }));
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isAnalyzing) {
      return;
    }

    try {
      const calculation = calculateInventory(input);

      setError("");
      setResult(null);
      setIsAnalyzing(true);

      analysisTimerRef.current = window.setTimeout(() => {
        setResult(calculation);
        setIsAnalyzing(false);

        scrollTimerRef.current = window.setTimeout(() => {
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
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.35),transparent_34%),radial-gradient(circle_at_85%_28%,rgba(14,165,233,0.18),transparent_32%),linear-gradient(135deg,#020617_0%,#07162f_48%,#06142c_100%)] px-4 py-10 text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:80px_80px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-64 h-[30rem] w-[30rem] rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-12 text-center">
          <div className="mx-auto inline-flex items-center justify-center gap-4 rounded-full border border-white bg-white px-9 py-5 text-2xl font-bold text-blue-700 shadow-[0_16px_45px_rgba(0,0,0,0.28)] md:text-3xl">
            <span className="text-3xl">📦</span>
            <span>FBA 재고 보충 계산기</span>
          </div>

          <h1 className="mt-7 text-[clamp(1.85rem,3vw,3.2rem)] font-extrabold leading-tight tracking-tight text-white lg:whitespace-nowrap">
            재고를 언제, 얼마나 보충해야 할까요?
          </h1>

          <p className="mt-4 text-[clamp(0.95rem,1.25vw,1.2rem)] leading-8 text-slate-300 lg:whitespace-nowrap">
            판매량과 공급 조건을 입력하면 발주 시작 시점과
            권장 발주량을 자동으로 계산합니다.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] md:p-8">
            <StepHeader
              number="01"
              title="판매 데이터"
              description="현재 재고와 최근 판매 흐름을 입력해 주세요."
            />

            <div className="mt-7 grid gap-6 md:grid-cols-2">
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
                  updateNumber(
                    "previousYearSameMonthSales",
                    value,
                  )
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

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] md:p-8">
            <StepHeader
              number="02"
              title="공급 조건"
              description="제품 발주와 FBA 입고에 필요한 조건입니다."
            />

            <div className="mt-7 grid gap-6 md:grid-cols-2">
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

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] md:p-8">
            <StepHeader
              number="03"
              title="운영 기준"
              description="현재 기업의 공급 및 재고 운영 환경을 선택하세요."
            />

            <div className="mt-8 space-y-10">
              <OptionSection
                title="공급 환경을 선택해 주세요"
                description="선택한 환경에 따라 안전재고 일수가 자동 적용됩니다."
              >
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
              </OptionSection>

              <OptionSection
                title="앞으로 3개월 내 행사 계획이 있나요?"
                description="성수기와 프로모션에 대비한 추가 재고를 반영합니다."
              >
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
              </OptionSection>

              <OptionSection
                title="재고 운영 방식을 선택해 주세요"
                description="새 재고 도착 후 확보할 목표 재고기간을 설정합니다."
              >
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
              </OptionSection>
            </div>
          </section>

          <button
            type="submit"
            disabled={isAnalyzing}
            className={[
              "group relative w-full overflow-hidden rounded-2xl px-6 py-5",
              "text-lg font-bold text-white",
              "bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600",
              "shadow-[0_14px_45px_rgba(37,99,235,0.38)]",
              "transition-all duration-200",
              "hover:-translate-y-1",
              "hover:shadow-[0_20px_60px_rgba(37,99,235,0.48)]",
              "active:translate-y-0 active:scale-[0.98]",
              "disabled:cursor-wait disabled:opacity-80",
            ].join(" ")}
          >
            <span className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />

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
            <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-lg">
              {error}
            </p>
          )}

          {isAnalyzing && <LoadingJourney />}
        </form>

        {result && currentStatus && (
          <section
            ref={resultRef}
            className="result-reveal mt-10 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] md:p-8"
          >
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  재고 상태
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-950">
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

            <div className="mt-7 rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 md:p-8">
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
              <h3 className="font-bold text-slate-950">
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

        <SeoGuideSection />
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
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-950 to-blue-950 text-xl font-bold text-white shadow-[0_8px_25px_rgba(15,23,42,0.25)]">
        {number}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-950">
          {title}
        </h2>

        <p className="mt-1 text-lg text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function OptionSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="font-bold text-slate-950">
        {title}
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>

      <div className="mt-4">{children}</div>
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
  const [draft, setDraft] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  return (
    <label className="block">
      <span className="mb-2 block font-semibold text-slate-900">
        {label}

        {optional && (
          <span className="ml-2 text-sm font-normal text-slate-400">
            선택
          </span>
        )}
      </span>

      <div className="flex items-center rounded-2xl border border-slate-300 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={draft}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);

            if (draft.trim() === "") {
              setDraft("0");
              onChange("0");
              return;
            }

            const normalized = String(
              Math.max(0, Number(draft) || 0),
            );

            setDraft(normalized);
            onChange(normalized);
          }}
          onChange={(event) => {
            const rawValue = event.target.value.replace(
              /[^0-9]/g,
              "",
            );

            setDraft(rawValue);
            onChange(rawValue);
          }}
          className="w-full bg-transparent py-4 text-lg font-semibold text-slate-950 outline-none placeholder:text-slate-400"
        />

        <span className="font-medium text-slate-500">
          {unit}
        </span>
      </div>

      {helpText && (
        <span className="mt-2 block text-sm leading-5 text-slate-500">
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
                ? "border-blue-500 bg-blue-50 shadow-[0_8px_25px_rgba(37,99,235,0.1)]"
                : "border-slate-200 bg-white hover:border-blue-300",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <strong className="block text-slate-950">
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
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
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-4 transition hover:border-blue-300 hover:bg-blue-50">
      <span className="text-slate-500">{label}</span>

      <strong className="text-slate-950">{value}</strong>
    </div>
  );
}

function LoadingJourney() {
  return (
    <section className="loading-reveal overflow-hidden rounded-3xl border border-blue-200 bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.22)]">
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
            <div className="loading-progress h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500" />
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

function SeoGuideSection() {
  const faqItems = [
    {
      question: "최근 90일 판매량은 어디서 확인하나요?",
      answer:
        "Amazon Seller Central의 Business Reports 또는 판매 보고서에서 최근 90일 판매수량을 확인할 수 있습니다. 최근 90일 총판매량을 3으로 나누면 월평균 판매량을 계산할 수 있습니다.",
    },
    {
      question: "입고 중인 재고도 입력해야 하나요?",
      answer:
        "이미 생산 중이거나 배송 중인 재고가 있다면 입력하는 것이 좋습니다. 입고 예정 수량을 반영하지 않으면 필요한 수량보다 더 많이 발주할 수 있습니다.",
    },
    {
      question: "작년 같은 달 판매량이 없으면 어떻게 하나요?",
      answer:
        "해당 데이터가 없다면 0으로 입력해도 됩니다. 이 경우 최근 90일 월평균 판매량을 중심으로 예상 판매량을 계산합니다.",
    },
    {
      question: "계산 결과대로 반드시 발주해야 하나요?",
      answer:
        "계산 결과는 입력한 판매량과 공급 조건을 기준으로 산출한 참고값입니다. 프로모션, 계절성, 현금흐름, 생산 상황과 Amazon 보관비를 함께 검토해야 합니다.",
    },
    {
      question: "안전재고가 많을수록 좋은가요?",
      answer:
        "안전재고가 많으면 품절 위험은 줄어들지만 보관비와 재고 부담이 증가합니다. 공급 지연 가능성과 판매 변동을 고려해 적절한 수준을 선택해야 합니다.",
    },
    {
      question: "판매량이 갑자기 증가하면 어떻게 해야 하나요?",
      answer:
        "광고 확대, 할인행사 또는 계절적 수요로 판매량이 급증한 경우 최근 판매량을 다시 계산하고 행사 계획과 공급 변동 옵션을 조정한 뒤 재분석하는 것이 좋습니다.",
    },
  ];

  return (
    <section className="mt-16 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.22)] md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-slate-200 pb-8">
          <p className="text-sm font-bold tracking-wider text-blue-700">
            FBA INVENTORY GUIDE
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            FBA 재고 보충 계산기 이용 가이드
          </h2>

          <p className="mt-4 max-w-3xl leading-7 text-slate-600">
            이 계산기는 현재 재고, 최근 판매량, 공급기간,
            안전재고와 최소 발주수량을 반영하여 발주 시작
            시점과 권장 발주량을 계산합니다.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <GuideCard
            number="01"
            title="FBA 재고 보충 계산기란?"
          >
            최근 판매 흐름과 공급 조건을 바탕으로 재고가 어느
            수준까지 내려갔을 때 발주를 시작해야 하는지,
            그때 몇 개를 발주하는 것이 적절한지 계산하는
            도구입니다.
          </GuideCard>

          <GuideCard number="02" title="재주문점이란?">
            재주문점은 새로운 재고가 도착하기 전 품절되지
            않도록 발주를 시작해야 하는 재고 수준입니다.
            예상 일판매량, 총 공급기간과 안전재고를 기준으로
            계산합니다.
          </GuideCard>

          <GuideCard number="03" title="안전재고란?">
            안전재고는 판매량 증가, 생산 지연, 운송 지연이나
            FBA 입고 처리 지연에 대비해 추가로 확보하는
            재고입니다. 공급 변동이 클수록 더 많은 안전재고가
            필요합니다.
          </GuideCard>

          <GuideCard number="04" title="MOQ란?">
            MOQ는 Minimum Order Quantity의 약자로, 공급업체가
            한 번의 주문에서 요구하는 최소 발주수량입니다.
            계산된 권장 발주량이 MOQ보다 작다면 최종 발주량은
            MOQ를 기준으로 조정됩니다.
          </GuideCard>

          <GuideCard
            number="05"
            title="최근 90일 판매량 확인 방법"
          >
            Amazon Seller Central에서 Business Reports 또는
            판매 보고서를 열고 최근 90일 판매수량을
            확인하세요. 최근 90일 총판매량을 3으로 나누면
            최근 월평균 판매량을 구할 수 있습니다.
          </GuideCard>

          <GuideCard
            number="06"
            title="계산 결과 활용 방법"
          >
            먼저 발주 시작 기준 재고를 확인하고, 현재 판매
            추세가 유지될 때 발주 시점까지 며칠이 남았는지
            확인하세요. 이후 MOQ 반영 최종 권장 발주량을
            생산 및 물류 계획에 활용하면 됩니다.
          </GuideCard>
        </div>

        <div className="mt-12">
          <p className="text-sm font-bold tracking-wider text-blue-700">
            FAQ
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-950">
            자주 묻는 질문
          </h2>

          <div className="mt-5 space-y-3">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-slate-200 bg-slate-50 transition open:border-blue-200 open:bg-blue-50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-slate-900">
                  <span>{item.question}</span>

                  <span className="text-xl text-blue-700 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="px-5 pb-5 leading-7 text-slate-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="flex items-center gap-2 font-bold text-amber-900">
            <span>⚠️</span>
            계산 결과 안내
          </h3>

          <p className="mt-3 leading-7 text-amber-900">
            본 계산 결과는 사용자가 입력한 판매량과 공급
            조건을 기반으로 산출된 참고값입니다. 실제 발주
            결정 시 재고 정확도, 판매 변동, 프로모션,
            생산·운송 지연, 현금흐름, Amazon 보관비와 정책을
            함께 검토해야 합니다.
          </p>
        </div>
      </div>
    </section>
  );
}

function GuideCard({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-lg">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
          {number}
        </span>

        <h3 className="text-lg font-bold text-slate-950">
          {title}
        </h3>
      </div>

      <p className="mt-4 leading-7 text-slate-600">
        {children}
      </p>
    </article>
  );
}