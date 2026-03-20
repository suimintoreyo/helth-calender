import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getUserId() {
  const session = await getServerSession(authOptions);
  return (session?.user as { id?: string })?.id;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const goal = await prisma.goal.findUnique({ where: { userId } });
  return NextResponse.json(goal ? { id: goal.id, targetWeight: goal.targetWeight } : null);
}

export async function PUT(request: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { targetWeight } = await request.json();
  if (!targetWeight) {
    return NextResponse.json({ error: "目標体重は必須です" }, { status: 400 });
  }

  const goal = await prisma.goal.upsert({
    where: { userId },
    update: { targetWeight },
    create: { userId, targetWeight },
  });

  return NextResponse.json({ id: goal.id, targetWeight: goal.targetWeight });
}
