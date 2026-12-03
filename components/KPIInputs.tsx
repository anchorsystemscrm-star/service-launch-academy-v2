"use client";

import { KPIData } from "@/types/business";

interface KPIInputsProps {
  value: KPIData;
  onChange: (value: KPIData) => void;
}

const firstFields = [
  { key: "leads", label: "People who asked about work", step: 1 },
  { key: "quotes", label: "Estimates sent", step: 1 },
  { key: "jobs", label: "Jobs booked", step: 1 }
] as const;

const extraFields = [
  { key: "completed", label: "Jobs finished", step: 1 },
  { key: "revenue", label: "Money earned ($)", step: 0.01 },
  { key: "reviews", label: "Customer reviews", step: 1 }
] as const;

export function KPIInputs({ value, onChange }: KPIInputsProps) {
  function fields(group: typeof firstFields | typeof extraFields) {
    return <div className="sla-kpi-inputs">
      {group.map((field) => (
        <label key={field.key} className="sla-field">
          <span className="sla-kpi-label">{field.label}</span>
          <input
            type="number"
            inputMode={field.step === 1 ? "numeric" : "decimal"}
            min={0}
            step={field.step}
            value={value[field.key]}
            onChange={(event) =>
              onChange({
                ...value,
                [field.key]: Math.max(0, Number(event.target.value || 0))
              })
            }
            className="sla-kpi-input"
          />
        </label>
      ))}
    </div>;
  }
  return <>{fields(firstFields)}<details className="sla-extra-numbers"><summary>Track more numbers</summary>{fields(extraFields)}</details></>;
}
