"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Card, FieldLabel, Header, selectClass, textareaClass } from "@/components/Ui";
import { formatMinutes } from "@/lib/dates";
import { supabase } from "@/lib/supabase";
import { summarizeCore } from "@/lib/stats";
import type { AchievementStatus } from "@/lib/types";
import { useCoreData } from "@/lib/useCoreData";

const supportUrl = process.env.NEXT_PUBLIC_SUPPORT_URL || "https://ofuse.me/";
const tanukiUrl = process.env.NEXT_PUBLIC_TANUKI_URL || "https://www.youtube.com/";

export default function ReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, cores, sessions, loading } = useCoreData();
  const core = cores.find((item) => item.id === params.id);
  const [achievement, setAchievement] =
    useState<AchievementStatus>("partially_achieved");
  const [reviewNote, setReviewNote] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (!user || !core) return;
    setSaving(true);
    setError("");
    const reviewResult = await supabase.from("reviews").insert({
      user_id: user.id,
      core_id: core.id,
      achievement_status: achievement,
      review_note: reviewNote.trim() || null
    });
    const coreResult = await supabase
      .from("cores")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", core.id)
      .eq("user_id", user.id);
    setSaving(false);

    if (reviewResult.error || coreResult.error) {
      setError(reviewResult.error?.message ?? coreResult.error?.message ?? "");
      return;
    }
    setDone(true);
  }

  if (loading || !core) {
    return (
      <main>
        <Header title="振り返り" eyebrow="Review" />
        <div className="px-5">
          <Card className="text-sm text-soil">
            {loading ? "読み込んでいます" : "Coreが見つかりません"}
          </Card>
        </div>
      </main>
    );
  }

  const summary = summarizeCore(core, sessions);

  if (done) {
    return (
      <main>
        <Header title="振り返りを保存しました" eyebrow="Review" />
        <div className="space-y-4 px-5">
          <Card>
            <p className="text-sm leading-6 text-soil">
              ここまで育てた時間は、次のCoreにもちゃんと残ります。
            </p>
            <button
              className="mt-4 min-h-12 w-full rounded-md bg-moss px-4 text-sm font-semibold text-paper"
              onClick={() => router.push("/")}
            >
              ホームへ戻る
            </button>
          </Card>
          <Card className="bg-gold/10">
            <p className="text-sm font-semibold">Core Timeを応援する</p>
            <p className="mt-2 text-sm leading-6 text-soil">
              Core Timeは全機能無料で公開しています。開発を応援していただける方は、投げ銭で支援できます。
            </p>
            <a
              href={supportUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-moss px-4 text-sm font-semibold text-paper"
            >
              応援リンクを開く <ExternalLink size={16} />
            </a>
          </Card>
          <Card>
            <p className="text-sm font-semibold">たぬきのまなびや</p>
            <p className="mt-2 text-sm leading-6 text-soil">
              思考と成長のヒントをYouTube・noteで発信しています。
            </p>
            <a
              href={tanukiUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-moss/20 px-4 text-sm font-semibold text-moss"
            >
              見に行く <ExternalLink size={16} />
            </a>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main>
      <Header title="Coreを振り返る" eyebrow="Review" />
      <div className="space-y-4 px-5">
        <Card>
          <p className="font-bold">{core.title}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Metric label="累計集中時間" value={formatMinutes(summary.totalMinutes)} />
            <Metric label="Core Score" value={String(summary.coreScore)} />
            <Metric label="平均集中度" value={summary.averageFocus.toFixed(1)} />
            <Metric
              label="目標達成率"
              value={summary.progressRate !== null ? `${summary.progressRate}%` : "-"}
            />
          </div>
          {core.result_goal ? (
            <p className="mt-4 text-sm leading-6 text-soil">{core.result_goal}</p>
          ) : null}
        </Card>

        <Card>
          <div>
            <FieldLabel>達成度</FieldLabel>
            <select
              className={selectClass}
              value={achievement}
              onChange={(event) =>
                setAchievement(event.target.value as AchievementStatus)
              }
            >
              <option value="achieved">達成した</option>
              <option value="partially_achieved">ある程度達成した</option>
              <option value="not_achieved">未達成</option>
            </select>
          </div>
          <div className="mt-5">
            <FieldLabel>振り返りメモ</FieldLabel>
            <textarea
              className={textareaClass}
              value={reviewNote}
              onChange={(event) => setReviewNote(event.target.value)}
              placeholder="よかったこと、次に変えたいこと"
            />
          </div>
          {error ? <p className="mt-4 text-sm text-soil">{error}</p> : null}
          <button
            className="mt-6 min-h-12 w-full rounded-md bg-moss px-4 text-sm font-semibold text-paper"
            disabled={saving}
            onClick={save}
          >
            {saving ? "保存中" : "振り返りを保存"}
          </button>
        </Card>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-cream p-3">
      <p className="text-xs text-soil">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}
