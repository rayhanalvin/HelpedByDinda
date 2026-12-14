import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-session";

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "WALI") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const wali = await prisma.wali.findUnique({
    where: { userId: session.userId },
    include: {
      murid: {
        where: { status: "APPROVED", endedAt: null },
        include: { murid: { include: { user: { select: { id: true, name: true, email: true } } } } },
      },
    },
  });

  if (!wali) {
    return NextResponse.json({ ok: true, data: [] });
  }

  return NextResponse.json({
    ok: true,
    data: wali.murid.map((relation) => ({
      relationId: relation.id,
      muridId: relation.muridId,
      name: relation.murid.user.name,
      email: relation.murid.user.email,
      isActive: relation.murid.isActive,
      kelas: relation.murid.kelas,
      sekolah: relation.murid.sekolah,
      approvedAt: relation.approvedAt,
    })),
  }, { headers: { "Cache-Control": "no-store" } });
}
