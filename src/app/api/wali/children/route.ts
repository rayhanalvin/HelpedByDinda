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
        include: {
          murid: {
            include: {
              user: { select: { id: true, name: true, avatarUrl: true, email: true } },
              rapot: { where: { status: "TERBIT" }, orderBy: { updatedAt: "desc" }, take: 1 },
              payments: { orderBy: { createdAt: "desc" }, take: 5 },
            },
          },
        },
      },
    },
  });

  if (!wali) {
    return NextResponse.json({ ok: true, data: [] });
  }

  const data = wali.murid.map((relation) => ({
    relationId: relation.id,
    relationApprovedAt: relation.approvedAt,
    murid: {
      id: relation.murid.id,
      name: relation.murid.user.name,
      email: relation.murid.user.email,
      avatarUrl: relation.murid.user.avatarUrl,
      kelas: relation.murid.kelas,
      sekolah: relation.murid.sekolah,
      statusBayarBulanIni: relation.murid.statusBayarBulanIni,
      latestRapot: relation.murid.rapot[0] || null,
      latestPayments: relation.murid.payments.map((payment) => ({
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
      })),
    },
  }));

  return NextResponse.json({ ok: true, data }, { headers: { "Cache-Control": "no-store" } });
}
