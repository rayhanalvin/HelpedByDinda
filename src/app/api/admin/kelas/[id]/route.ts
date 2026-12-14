import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth-session";

const categoryLimits = {
  PRIVATE: 1,
  SEMI_PRIVATE: 3,
  GROUP: 10,
} as const;

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const current = await prisma.kelas.findUnique({
    where: { id },
    include: { memberships: { where: { status: "ACTIVE" } } },
  });
  if (!current) return NextResponse.json({ ok: false, message: "Kelas tidak ditemukan." }, { status: 404 });

  const category = body.category ? String(body.category).toUpperCase() : current.category;
  if (!["PRIVATE", "SEMI_PRIVATE", "GROUP"].includes(category)) {
    return NextResponse.json({ ok: false, message: "Kategori kelas tidak valid." }, { status: 400 });
  }
  const memberIds = Array.isArray(body.memberIds)
    ? Array.from(new Set((body.memberIds as unknown[]).map(String).filter(Boolean)))
    : current.memberships.map((membership) => membership.muridId);

  const minimum = category === "PRIVATE" ? 1 : category === "SEMI_PRIVATE" ? 2 : 4;
  const maximum = categoryLimits[category as keyof typeof categoryLimits];
  if (memberIds.length < minimum || memberIds.length > maximum) {
    return NextResponse.json({ ok: false, message: `Jumlah anggota harus ${minimum}${minimum === maximum ? "" : `-${maximum}`} untuk kategori ${category}.` }, { status: 400 });
  }

  const validMembers = await prisma.murid.count({ where: { id: { in: memberIds }, isActive: true } });
  if (validMembers !== memberIds.length) {
    return NextResponse.json({ ok: false, message: "Satu atau lebih murid tidak aktif atau tidak ditemukan." }, { status: 400 });
  }

  const result = await prisma.$transaction(async (transaction) => {
    const kelas = await transaction.kelas.update({
      where: { id },
      data: {
        name: body.name ? String(body.name).trim() : current.name,
        subject: body.subject ? String(body.subject).trim() : current.subject,
        grade: body.grade !== undefined ? (String(body.grade).trim() || null) : current.grade,
        programId: body.programId !== undefined ? (String(body.programId).trim() || null) : current.programId,
        category: category as "PRIVATE" | "SEMI_PRIVATE" | "GROUP",
        capacity: maximum,
        mode: body.mode === "ONLINE" ? "ONLINE" : body.mode === "OFFLINE" ? "OFFLINE" : current.mode,
        location: body.location !== undefined ? (String(body.location).trim() || null) : current.location,
        tutorId: body.tutorId !== undefined ? (String(body.tutorId).trim() || null) : current.tutorId,
        status: body.status ? String(body.status).trim().toUpperCase() : current.status,
      },
    });

    const activeIds = new Set(current.memberships.map((membership) => membership.muridId));
    const now = new Date();

    for (const membership of current.memberships) {
      if (!memberIds.includes(membership.muridId)) {
        await transaction.kelasMembership.update({
          where: { id: membership.id },
          data: { status: "INACTIVE", activeTo: now },
        });
      }
    }

    for (const muridId of memberIds) {
      if (!activeIds.has(muridId)) {
        await transaction.kelasMembership.create({
          data: {
            kelasId: id,
            muridId,
            variantId: body.variantId ? String(body.variantId).trim() : null,
            agreedPrice: Number.isInteger(Number(body.agreedPrice)) && Number(body.agreedPrice) >= 0 ? Number(body.agreedPrice) : null,
            status: "ACTIVE",
          },
        });
      }
    }

    return kelas;
  });

  return NextResponse.json({ ok: true, data: result });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const reason = String(body.reason || "").trim();
  const current = await prisma.kelas.findUnique({
    where: { id },
    include: { sessions: { where: { status: { in: ["TERJADWAL", "BERLANGSUNG"] } }, select: { id: true } } },
  });
  if (!current) return NextResponse.json({ ok: false, message: "Kelas tidak ditemukan." }, { status: 404 });
  if (current.sessions.length > 0) {
    return NextResponse.json({ ok: false, message: "Kelas tidak dapat diarsipkan karena masih memiliki sesi aktif. Batalkan atau pindahkan sesi terlebih dahulu." }, { status: 409 });
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.kelas.update({
      where: { id },
      data: { status: "ARCHIVED", location: reason ? `${current.location || ""}\nAlasan arsip: ${reason}`.trim() : current.location },
    });
    await transaction.kelasMembership.updateMany({
      where: { kelasId: id, status: "ACTIVE" },
      data: { status: "INACTIVE", activeTo: new Date() },
    });
  });

  return NextResponse.json({ ok: true, message: "Kelas berhasil diarsipkan; histori transaksi dan keanggotaan tetap tersimpan." });
}
