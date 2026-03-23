import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateBMI, toDateOnly } from "@/lib/utils";

async function getUserId() {
  const session = await getServerSession(authOptions);
  return (session?.user as { id?: string })?.id;
}

export async function GET(request: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "month";

  let dateFrom: Date | undefined;
  const now = new Date();
  if (period === "week") {
    dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (period === "month") {
    dateFrom = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
  } else if (period === "3months") {
    dateFrom = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
  }

  const records = await prisma.record.findMany({
    where: {
      userId,
      ...(dateFrom ? { date: { gte: dateFrom } } : {}),
    },
    orderBy: { date: "asc" },
  });

  return NextResponse.json(
    records.map((r) => ({
      id: r.id,
      date: r.date.toISOString().split("T")[0],
      weight: r.weight,
      bodyFat: r.bodyFat,
      bmi: r.bmi,
      memo: r.memo,
    }))
  );
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { date, weight, bodyFat, memo } = await request.json();
  if (!date || !weight) {
    return NextResponse.json({ error: "日付と体重は必須です" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const bmi = user?.height ? calculateBMI(weight, user.height) : null;
  const dateObj = toDateOnly(date);

  const record = await prisma.record.upsert({
    where: { userId_date: { userId, date: dateObj } },
    update: { weight, bodyFat: bodyFat || null, bmi, memo: memo || null },
    create: { userId, date: dateObj, weight, bodyFat: bodyFat || null, bmi, memo: memo || null },
  });

  return NextResponse.json({
    id: record.id,
    date: record.date.toISOString().split("T")[0],
    weight: record.weight,
    bodyFat: record.bodyFat,
    bmi: record.bmi,
    memo: record.memo,
  });
}

export async function DELETE(request: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

  await prisma.record.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
