"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { RecordData, GoalData } from "@/types";

interface Props {
  records: RecordData[];
  goal: GoalData | null;
  period: string;
  onPeriodChange: (p: string) => void;
}

const periods = [
  { value: "week", label: "1週間" },
  { value: "month", label: "1ヶ月" },
  { value: "3months", label: "3ヶ月" },
  { value: "all", label: "全期間" },
];

export default function WeightChart({ records, goal, period, onPeriodChange }: Props) {
  const [showWeight, setShowWeight] = useState(true);
  const [showBodyFat, setShowBodyFat] = useState(true);
  const [showBMI, setShowBMI] = useState(false);

  const data = records.map((r) => ({
    date: r.date,
    体重: r.weight,
    体脂肪率: r.bodyFat,
    BMI: r.bmi,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-semibold text-gray-700">推移グラフ</h2>
        <div className="flex gap-1">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => onPeriodChange(p.value)}
              className={`px-2 py-1 text-xs rounded ${
                period === p.value
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-3 mb-3 text-xs">
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showWeight} onChange={(e) => setShowWeight(e.target.checked)} />
          体重
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showBodyFat} onChange={(e) => setShowBodyFat(e.target.checked)} />
          体脂肪率
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={showBMI} onChange={(e) => setShowBMI(e.target.checked)} />
          BMI
        </label>
      </div>
      {data.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-10">データがありません</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            {showWeight && (
              <Line type="monotone" dataKey="体重" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            )}
            {showBodyFat && (
              <Line type="monotone" dataKey="体脂肪率" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
            )}
            {showBMI && (
              <Line type="monotone" dataKey="BMI" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            )}
            {goal && showWeight && (
              <ReferenceLine y={goal.targetWeight} stroke="#ef4444" strokeDasharray="5 5" label="目標" />
            )}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
