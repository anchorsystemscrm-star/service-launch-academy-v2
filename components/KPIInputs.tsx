"use client";

import { KPIData } from "@/types/business";

interface KPIInputsProps {
  value: KPIData;
  onChange: (value: KPIData) => void;
}

const fieldConfig: Array<{ key: keyof KPIData; label: string; step: number }> = [
  { key: "leads", label: "Leads This Week", step: 1 },
  { key: "quotes", label: "Quotes This Week", step: 1 },
  { key: "jobs", label: "Jobs Won", step: 1 },
  { key: "completed", label: "Jobs Completed", step: 1 },
  { key: "revenue", label: "Revenue ($)", step: 50 },
  { key: "reviews", label: "Reviews", step: 1 }
];

export function KPIInputs({ value, onChange }: KPIInputsProps) {
  return (
    <div className="sla-kpi-inputs">
      {fieldConfig.map((field) => (
        <label key={field.key} className="sla-field">
          <span className="sla-kpi-label">{field.label}</span>
          <input
            type="number"
            min={0}
            step={field.step}
            value={value[field.key]}
            onChange={(event) =>
              onChange({
                ...value,
                [field.key]: Number(event.target.value || 0)
              })
            }
            className="sla-kpi-input"
          />
        </label>
      ))}
    </div>
  );
}
