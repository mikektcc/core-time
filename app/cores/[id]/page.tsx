"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, Header, PrimaryLink, SecondaryLink } from "@/components/Ui";
import { daysBetweenInclusive, elapsedDays, formatDateJP, formatMinutes } from "@/lib/dates";
import { summarizeCore } from "@/lib/stats";
import { useCoreData } from "@/lib/useCoreData";

export default function CoreDetailPage() {
  const params = useParams<{ id: string }>();
  const { cores, sessions, loading } = useCoreData();
  const core = cores.find((item) => item.id === params.id);

  if (loading) {
    return (
      <main>
        <Header title="Core詳細" eyebrow="Core" />
        <div className="px-5">
          <Card className="text-sm text-soil">読み込んでいます</Card>
        </div>
      </main>
    );
  }

  if (!core) {
    return (
      <main>
        <Header title="Coreが見つかりません" eyebrow="Core" />
        <div className="px-5">
          <SecondaryLink href="/">ホームへ戻る</SecondaryLink>
        </div>
      </main>
    );
  }

  const coreSessions = sessions.filter((session) => session.core_id === core.id);
  const summary = summarizeCore(core, sessions);
  const totalDays = daysBetweenInclusive(core.period_start, core.period_end);
  const passedDays = Math.min(totalDays, elapsedDays(core.period_start));

  return (
    <main>
      <Header title={core.title} eyebrow={core.label ?? "Core"} />
      <div className="space-y-4 px-5">
        <Card>
          <p className="text-sm text-soil">
            {formatDateJP(core.period_start)} - {formatDateJP(core.period_end)}
          </p>
          {core.result_goal ? (
            <p className="mt-3 text-sm leading-6 text-bark">{core.result_goal}</p>
          ) : null}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Metric label="累計集中時間" value={formatMinutes(summary.totalMinutes)} />
            <Metric label="Core Score" value={String(summary.coreScore)} />
            <Metric label="平均集中度" value={summary.averageFocus.toFixed(1)} />
            <Metric label="取り組んだ日数" value={`${summary.activeDays}日`} />
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-xs text-soil">
              <span>経過 {passedDays}日</span>
              <span>全{totalDays}日</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-moss/10">
              <div
                className="h-full rounded-full bg-moss"
                style={{ width: `${Math.round((passedDays / totalDays) * 100)}%` }}
              />
            </div>
          </div>
          {summary.progressRate !== null ? (
            <div className="mt-5">
              <div className="flex justify-between text-xs text-soil">
                <span>目標時間に対する進捗</span>
                <span>{summary.progressRate}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-gold/20">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: `${summary.progressRate}%` }}
                />
              </div>
            </div>
          ) : null}
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <PrimaryLink href={`/record/manual?core=${core.id}`}>記録する</PrimaryLink>
          <SecondaryLink href={`/review/${core.id}`}>振り返る</SecondaryLink>
        </div>

        <section>
          <h2 className="mb-3 text-lg font-bold">最近の集中記録</h2>
          {coreSessions.length === 0 ? (
            <Card className="text-sm leading-6 text-soil">
              まだ記録がありません。小さな積み上げから始めましょう。
            </Card>
          ) : (
            <div className="space-y-3">
              {coreSessions.slice(0, 8).map((session) => (
                <Card key={session.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{session.title}</p>
                      <p className="mt-1 text-xs text-soil">
                        {formatDateJP(session.recorded_at)} ・ 集中度
                        {session.focus_level}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-moss">
                      {formatMinutes(session.duration_minutes)}
                    </p>
                  </div>
                  {session.note ? (
                    <p className="mt-3 text-sm leading-6 text-soil">{session.note}</p>
                  ) : null}
                </Card>
              ))}
            </div>
          )}
        </section>
        <Link href="/" className="block py-2 text-center text-sm font-semibold text-moss">
          ホームへ戻る
        </Link>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-cream p-3">
      <p className="text-xs text-soil">{label}</p>
      <p className="mt-1 text-lg font-bold text-bark">{value}</p>
    </div>
  );
}
