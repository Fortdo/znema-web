"use client";

import { useEffect, useState } from "react";
import { PageShell } from "@/app/components/ui/PageShell";
import { Card, CardBody, CardHeader } from "@/app/components/ui/Card";
import { Button } from "@/app/components/ui/Button";
import { PosterCard } from "@/app/components/ui/PosterCard";
import { Skeleton } from "@/app/components/ui/Skeleton";
import { EmptyState } from "@/app/components/ui/EmptyState";

import { getMyListApi, removeFromMyListApi } from "@/services/myListApi";
import type { Title } from "@/services/titlesApi";

export default function MyListPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Title[]>([]);

  async function load() {
    setLoading(true);
    try {
      const res = await getMyListApi();
      setItems(res.items ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <PageShell>
      <Card className="bg-black/30">
        <CardHeader
          title="My List"
          subtitle="รายการที่คุณบันทึกไว้"
          right={
            <Button variant="outline" onClick={load}>
              รีเฟรช
            </Button>
          }
        />

        <CardBody className="pt-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[2/3] rounded-3xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="ยังไม่มีรายการใน My List"
              description="ไปหน้า Browse แล้วกดเพิ่มรายการที่ชอบ"
              actionText="ไป Browse"
              onAction={() => (window.location.href = "/browse")}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {items.map((t) => (
                <PosterCard
                  key={t.id}
                  id={t.id}
                  href={`/watch/${encodeURIComponent(t.id)}`}
                  title={t.name}
                  imageUrl={t.posterUrl || t.backdropUrl}
                  year={t.year}
                  zone={t.zone}
                  initialFavorite={true}
                  footerRight={
                    <Button
                      variant="ghost"
                      className="w-full border border-znema-border/35 bg-black/35 hover:bg-red-500/15"
                      onClick={(e) => {
                        e.preventDefault();
                        removeFromMyListApi(t.id).then(load).catch(() => {});
                      }}
                    >
                      ลบออก
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </PageShell>
  );
}
