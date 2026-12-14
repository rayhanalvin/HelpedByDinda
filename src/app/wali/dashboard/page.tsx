"use client";

import * as React from "react";
import { apiFetch } from "@/lib/api";

type ChildRow = {
  relationId: string;
  murid: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
    kelas: string;
    sekolah: string;
    statusBayarBulanIni: string;
    latestRapot: { periode: string; nilaiAkhir: number; status: string } | null;
  };
};

export default function WaliDashboardPage() {
  const [children, setChildren] = React.useState<ChildRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiFetch<{ ok: boolean; data: ChildRow[] }>("/api/wali/children")
      .then((result) => setChildren(result.data || []))
      .catch(() => setChildren([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Anak Bimbingan Saya</h1>
        <p className="mt-1 text-sm text-muted-foreground">Data hanya ditampilkan untuk relasi wali yang telah disetujui admin.</p>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Memuat data anak...</p>
      ) : children.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">Belum ada anak yang terhubung secara sah.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {children.map((child) => (
            <section key={child.relationId} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-bold text-foreground">{child.murid.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{child.murid.kelas} - {child.murid.sekolah}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-muted/40 p-3"><span className="block text-xs text-muted-foreground">Status SPP</span><b>{child.murid.statusBayarBulanIni}</b></div>
                <div className="rounded-lg bg-muted/40 p-3"><span className="block text-xs text-muted-foreground">Rapot Terakhir</span><b>{child.murid.latestRapot ? `${child.murid.latestRapot.nilaiAkhir} - ${child.murid.latestRapot.periode}` : "Belum ada"}</b></div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
