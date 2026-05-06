"use client";

import Link from "next/link";
import { ArrowRight, PenLine, TimerReset } from "lucide-react";
import { Card, Header, PrimaryLink, SecondaryLink } from "@/components/Ui";
import { formatMinutes } from "@/lib/dates";
import { filterToday, summarizeCore, summarizeSessions } from "@/lib/stats";
import { useCoreData } from "@/lib/useCoreData";

export default function HomePage() {
  const { cores, sessions, loading, error } = useCoreData();
  const activeCores = cores.filter((core) => core.status === "active");
  const today = summarizeSessions(filterToday(sessions));

  return (
    <main>
      <Header title="今日のCore Time" eyebrow="Core Time" />
      <div className="space-y-4 px-5">
        {error ? <Card className="text-sm text-soil">{error}</Card> : null}
        <Card className="!bg-moss text-paper">
          <p className="text-sm text-paper/75">今日の成長時間</p>
          <p className="mt-2 text-4xl font-bold tracking-normal">
            {formatMinutes(today.totalMinutes)}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-md !bg-paper/10 p-3">
              <p className="text-xs text-paper/70">Core Score</p>
              <p className="mt-1 text-xl font-semibold">{today.coreScore}</p>
            </div>
            <div className="rounded-md !bg-paper/10 p-3">
              <p className="text-xs text-paper/70">平均集中度</p>
              <p className="mt-1 text-xl font-semibold">
                {today.averageFocus.toFixed(1)}
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <PrimaryLink href="/record/manual">
            <span className="inline-flex items-center gap-2">
              <PenLine size={18} /> あとから記録
            </span>
          </PrimaryLink>
          <SecondaryLink href="/record">
            <span className="inline-flex items-center gap-2">
              <TimerReset size={18} /> 今から集中
            </span>
          </SecondaryLink>
        </div>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-bark">育てているCore</h2>
            <Link href="/cores/new" className="text-sm font-semibold text-moss">
              新しく作る
            </Link>
          </div>
          {loading ? (
            <Card className="text-sm text-soil">読み込んでいます</Card>
          ) : activeCores.length === 0 ? (
            <Card>
              <p className="text-sm leading-6 text-soil">
                まずは短期間で伸ばしたいCoreをひとつ作りましょう。
              </p>
              <div className="mt-4">
                <PrimaryLink href="/cores/new">Coreを作成する</PrimaryLink>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {activeCores.map((core) => {
                const summary = summarizeCore(core, sessions);
                return (
                  <Link key={core.id} href={`/cores/${core.id}`}>
                    <Card className="transition hover:border-moss/30">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-base font-bold">{core.title}</p>
                          <p className="mt-1 text-xs text-soil">
                            {core.label ?? "ラベルなし"} ・{" "}
                            {formatMinutes(summary.totalMinutes)}
                          </p>
                        </div>
                        <ArrowRight className="mt-1 shrink-0 text-moss" size={18} />
                      </div>
                      {summary.progressRate !== null ? (
                        <div className="mt-4">
                          <div className="h-2 overflow-hidden rounded-full bg-moss/10">
                            <div
                              className="h-full rounded-full bg-gold"
                              style={{ width: `${summary.progressRate}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs text-soil">
                            目標時間の{summary.progressRate}%
                          </p>
                        </div>
                      ) : null}
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <Card className="bg-gold/10">
          <p className="text-sm font-semibold text-bark">β版として育てています</p>
          <p className="mt-2 text-sm leading-6 text-soil">
            Core Timeは全機能無料で公開中です。使いながら感じたことを送ってもらえると、次の改善に反映できます。
          </p>
        </Card>
      </div>
    </main>
  );
}
