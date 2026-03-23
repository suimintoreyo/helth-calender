"use client";

import { useState } from "react";
import { GoalData } from "@/types";

interface Props {
  goal: GoalData | null;
  onSaved: () => void;
}

export default function GoalSetting({ goal, onSaved }: Props) {
  const [targetWeight, setTargetWeight] = useState(goal?.targetWeight?.toString() || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetWeight) return;

    setLoading(true);
    const res = await fetch("/api/goals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetWeight: parseFloat(targetWeight) }),
    });
    setLoading(false);
    if (res.ok) onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <div>
        <label className="block text-xs text-gray-500 mb-1">目標体重 (kg)</label>
        <input
          type="number"
          step="0.1"
          value={targetWeight}
          onChange={(e) => setTargetWeight(e.target.value)}
          placeholder="60.0"
          className="border rounded px-2 py-1.5 text-sm w-28"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="bg-emerald-600 text-white px-3 py-1.5 rounded text-sm hover:bg-emerald-700 disabled:opacity-50"
      >
        設定
      </button>
    </form>
  );
}
