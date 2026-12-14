import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-session";

const categoryCapacity = {
  PRIVATE: [1, 1],
  SEMI_PRIVATE: [2, 3],
  GROUP: [4, 10],
} as const;

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const classes = await prisma.kelas.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      memberships: {
        where: { status: "ACTIVE" },
        include: { murid: { include: { user: { select: { id: true, name: true, email: true } } } } },
      },
    },
  });

  return NextResponse.json({
    ok: true,
    data: classes.map((item) => ({
      ...item,
      activeMemberCount: item.memberships.length,
      members: item.memberships.map((membership) => ({
        membershipId: membership.id,
        muridId: membership.muridId,
        name: membership.murid.user.name,
        email: membership.murid.user.email,
        agreedPrice: membership.agreedPrice,
        activeFrom: membership.activeFrom,
        activeTo: membership.activeTo,
      })),
    })),
  });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const code = String(body.code || "").trim();
  const subject = String(body.subject || "").trim();
  const category = String(body.category || "PRIVATE").toUpperCase();
  if (!name || !subject) {
    return NextResponse.json({ ok: false, message: "Nama kelas dan mata pelajaran wajib diisi." }, { status: 400 });
  }
  if (!["PRIVATE", "SEMI_PRIVATE", "GROUP"].includes(category)) {
    return NextResponse.json({ ok: false, message: "Kategori kelas tidak valid." }, { status: 400 });
  }

  const memberIds = Array.isArray(body.memberIds)
    ? Array.from(new Set((body.memberIds as unknown[]).map(String).filter(Boolean)))
    : [];
  const [minCapacity, maxCapacity] = categoryCapacity[category as keyof typeof categoryCapacity];
  if (memberIds.length < minCapacity || memberIds.length > maxCapacity) {
    return NextResponse.json({ ok: false, message: `Kapasitas ${category} harus ${minCapacity}${maxCapacity === minCapacity ? "" : `-${maxCapacity}`} siswa aktif.` }, { status: 400 });
  }

  const memberCount = await prisma.murid.count({ where: { id: { in: memberIds }, isActive: true } });
  if (memberCount !== memberIds.length) {
    return NextResponse.json({ ok: false, message: "Satu atau lebih murid tidak aktif atau tidak ditemukan." }, { status: 400 });
  }

  const finalCode = code || `KLS-${Date.now()}`;
  const existingCode = await prisma.kelas.findUnique({ where: { code: finalCode }, select: { id: true } });
  if (existingCode) {
    return NextResponse.json({ ok: false, message: "Kode kelas sudah digunakan." }, { status: 409 });
  }

  const result = await prisma.$transaction(async (transaction) => {
    const kelas = await transaction.kelas.create({
      data: {
        code: finalCode,
        name,
        subject,
        grade: body.grade ? String(body.grade).trim() : null,
        programId: body.programId ? String(body.programId).trim() : null,
        category: category as "PRIVATE" | "SEMI_PRIVATE" | "GROUP",
        capacity: maxCapacity,
        mode: body.mode === "ONLINE" ? "ONLINE" : "OFFLINE",
        location: body.location ? String(body.location).trim() : null,
        tutorId: body.tutorId ? String(body.tutorId).trim() : null,
      },
    });

    await transaction.kelasMembership.createMany({
      data: memberIds.map((muridId) => ({
        kelasId: kelas.id,
        muridId,
        variantId: body.variantId ? String(body.variantId).trim() : null,
        agreedPrice: Number.isInteger(Number(body.agreedPrice)) && Number(body.agreedPrice) >= 0 ? Number(body.agreedPrice) : null,
        status: "ACTIVE",
      })),
      skipDuplicates: true,
    });

    return kelas;
  });

  return NextResponse.json({ ok: true, data: result }, { status: 201 });
}
