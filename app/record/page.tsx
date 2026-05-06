"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Header, PrimaryLink } from "@/components/Ui";
import { useCoreData } from "@/lib/useCoreData";

export default function RecordPage() {
  const { cores, loading } = useCoreData();
  const activeCores = cores.filter((core) => core.status === "active");

  return (
    <main>
      <Header title="集中記録をつける" eyebrow="Record" />
      <div className="space-y-4 px-5">
        <Card>
          <p className="text-sm leading-6 text-soil">
            Phase 1では、あとから記録を先に使えるようにしています。タイマー記録は次のフェーズで追加予定です。
          </p>
          <div className="mt-4">
            <PrimaryLink href="/record/manual">あとから記録する</PrimaryLink>
          </div>
        </Card>

        <section>
          <h2 className="mb-3 text-lg font-bold">記録するCoreを選ぶ</h2>
          {loading ? (
            <Card className="text-sm text-soil">読み込んでいます</Card>
          ) : activeCores.length === 0 ? (
            <Card className="text-sm leading-6 text-soil">
              進行中のCoreがまだありません。フリー記録として残すこともできます。
            </Card>
          ) : (
            <div className="space-y-3">
              {activeCores.map((core) => (
                <Link key={core.id} href={`/record/manual?core=${core.id}`}>
                  <Card>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold">{core.title}</p>
                        <p className="mt-1 text-xs text-soil">{core.label}</p>
                      </div>
                      <ArrowRight className="text-moss" size={18} />
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
