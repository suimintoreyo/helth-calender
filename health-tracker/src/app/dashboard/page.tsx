"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { RecordData, GoalData } from "@/types";
import SummaryCards from "@/components/SummaryCards";
import RecordForm from "@/components/RecordForm";
import WeightChart from "@/components/WeightChart";
import Calendar from "@/components/Calendar";
import GoalSetting from "@/components/GoalSetting";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [records, setRecords] = useState<RecordData[]>([]);
  const [allRecords, setAllRecords] = useState<RecordData[]>([]);
  const [goal, setGoal] = useState<GoalData | null>(null);
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchRecords = useCallback(async () => {
    const res = await fetch(`/api/records?period=${period}`);
    if (res.ok) setRecords(await res.json());
  }, [period]);

  const fetchAllRecords = useCallback(async () => {
    const res = await fetch("/api/records?period=all");
    if (res.ok) setAllRecords(await res.json());
  }, []);

  const fetchGoal = useCallback(async () => {
    const res = await fetch("/api/goals");
    if (res.ok) {
      const data = await res.json();
      setGoal(data);
    }
  }, []);

  useEffect(() => {
    if (session) {
      fetchRecords();
      fetchAllRecords();
      fetchGoal();
    }
  }, [session, fetchRecords, fetchAllRecords, fetchGoal]);

  const handleSaved = () => {
    fetchRecords();
    fetchAllRecords();
  };

  if (status === "loading") {
    return <p className="text-center text-gray-400 mt-20">読み込み中...</p>;
  }

  if (!session) return null;

  return (
    <div className="space-y-6">
      <SummaryCards records={allRecords} goal={goal} />
      <RecordForm onSaved={handleSaved} />
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <WeightChart records={records} goal={goal} period={period} onPeriodChange={setPeriod} />
        </div>
        <div className="space-y-4">
          <Calendar records={allRecords} />
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">目標設定</h2>
            <GoalSetting goal={goal} onSaved={fetchGoal} />
          </div>
        </div>
      </div>
    </div>
  );
}
