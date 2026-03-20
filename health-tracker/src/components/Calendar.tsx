"use client";

import { useState, useMemo } from "react";
import { RecordData } from "@/types";
import { getBMILabel } from "@/lib/utils";

interface Props {
  records: RecordData[];
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function Calendar({ records }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedRecord, setSelectedRecord] = useState<RecordData | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const recordMap = useMemo(() => {
    const map: Record<string, RecordData> = {};
    records.forEach((r) => (map[r.date] = r));
    return map;
  }, [records]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getDateStr = (day: number) => {
    const m = String(month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="text-gray-500 hover:text-gray-700 px-2">&lt;</button>
        <h2 className="text-sm font-semibold text-gray-700">
          {year}年{month + 1}月
        </h2>
        <button onClick={nextMonth} className="text-gray-500 hover:text-gray-700 px-2">&gt;</button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1 text-gray-500 font-medium">
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const dateStr = getDateStr(day);
          const hasRecord = !!recordMap[dateStr];
          return (
            <button
              key={dateStr}
              onClick={() => setSelectedRecord(recordMap[dateStr] || null)}
              className={`py-1.5 text-sm rounded relative hover:bg-gray-50 ${
                hasRecord ? "font-semibold text-emerald-700" : "text-gray-600"
              }`}
            >
              {day}
              {hasRecord && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
      {selectedRecord && (
        <div className="mt-3 pt-3 border-t text-sm space-y-1">
          <p className="font-medium text-gray-700">{selectedRecord.date} の記録</p>
          <p>体重: {selectedRecord.weight} kg</p>
          {selectedRecord.bodyFat && <p>体脂肪率: {selectedRecord.bodyFat}%</p>}
          {selectedRecord.bmi && (
            <p>
              BMI: {selectedRecord.bmi}（{getBMILabel(selectedRecord.bmi)}）
            </p>
          )}
          {selectedRecord.memo && <p>メモ: {selectedRecord.memo}</p>}
          <button
            onClick={() => setSelectedRecord(null)}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            閉じる
          </button>
        </div>
      )}
    </div>
  );
}
