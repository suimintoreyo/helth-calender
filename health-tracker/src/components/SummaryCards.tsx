"use client";

import { RecordData, GoalData } from "@/types";
import { getBMILabel } from "@/lib/utils";

interface Props {
  records: RecordData[];
  goal: GoalData | null;
}

export default function SummaryCards({ records, goal }: Props) {
  const latest = records.length > 0 ? records[records.length - 1] : null;
  const currentWeight = latest?.weight;
  const currentBMI = latest?.bmi;
  const remaining = currentWeight && goal ? Math.round((currentWeight - goal.targetWeight) * 10) / 10 : null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white rounded-lg shadow p-4">
        <p className="text-xs text-gray-500">現在の体重</p>
        <p className="text-2xl font-bold text-gray-800">
          {currentWeight ? `${currentWeight} kg` : "---"}
        </p>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <p className="text-xs text-gray-500">目標体重</p>
        <p className="text-2xl font-bold text-emerald-600">
          {goal ? `${goal.targetWeight} kg` : "未設定"}
        </p>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <p className="text-xs text-gray-500">目標まで</p>
        <p className={`text-2xl font-bold ${remaining && remaining > 0 ? "text-orange-500" : "text-emerald-600"}`}>
          {remaining !== null ? `${remaining > 0 ? "+" : ""}${remaining} kg` : "---"}
        </p>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <p className="text-xs text-gray-500">BMI</p>
        <p className="text-2xl font-bold text-gray-800">
          {currentBMI ?? "---"}
        </p>
        {currentBMI && (
          <p className="text-xs text-gray-500">{getBMILabel(currentBMI)}</p>
        )}
      </div>
    </div>
  );
}
