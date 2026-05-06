"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, FieldLabel, Header, inputClass, selectClass, textareaClass } from "@/components/Ui";
import { useCurrentUser } from "@/components/AuthGate";
import { addDaysISO, todayISO } from "@/lib/dates";
import { supabase } from "@/lib/supabase";
import type { GoalType } from "@/lib/types";

const labels = ["学習", "健康", "仕事", "創作", "副業", "暮らし", "その他"];
const periods = [
  { label: "7日", value: "7" },
  { label: "14日", value: "14" },
  { label: "30日", value: "30" },
  { label: "60日", value: "60" },
  { label: "90日", value: "90" },
  { label: "カスタム", value: "custom" }
];

export default function NewCorePage() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("30");
  const [customEnd, setCustomEnd] = useState(addDaysISO(todayISO(), 30));
  const [resultGoal, setResultGoal] = useState("");
  const [goalType, setGoalType] = useState<GoalType>("none");
  const [targetMinutes, setTargetMinutes] = useState("");
  const [targetFrequency, setTargetFrequency] = useState("");
  const [label, setLabel] = useState("学習");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (!user || !title.trim()) return;
    setSaving(true);
    setError("");
    const start = todayISO();
    const end = period === "custom" ? customEnd : addDaysISO(start, Number(period));
    const { data, error: saveError } = await supabase
      .from("cores")
      .insert({
        user_id: user.id,
        title: title.trim(),
        label,
        period_start: start,
        period_end: end,
        result_goal: resultGoal.trim() || null,
        goal_type: goalType,
        target_minutes:
          goalType === "time" ? Math.max(1, Number(targetMinutes) * 60) : null,
        target_frequency_per_week:
          goalType === "frequency" ? Math.max(1, Number(targetFrequency)) : null
      })
      .select("id")
      .single();
    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }
    router.push(`/cores/${data.id}`);
  }

  return (
    <main>
      <Header title="新しいCoreを作る" eyebrow="Grow" />
      <div className="px-5">
        <Card>
          <div>
            <FieldLabel>Core名</FieldLabel>
            <input
              className={inputClass}
              placeholder="英語の参考書を1冊やり切る"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>期間</FieldLabel>
              <select
                className={selectClass}
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              >
                {periods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>ラベル</FieldLabel>
              <select
                className={selectClass}
                value={label}
                onChange={(event) => setLabel(event.target.value)}
              >
                {labels.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          {period === "custom" ? (
            <div className="mt-5">
              <FieldLabel>終了日</FieldLabel>
              <input
                className={inputClass}
                type="date"
                value={customEnd}
                onChange={(event) => setCustomEnd(event.target.value)}
              />
            </div>
          ) : null}

          <div className="mt-5">
            <FieldLabel>成果目標</FieldLabel>
            <textarea
              className={textareaClass}
              placeholder="参考書を1周する"
              value={resultGoal}
              onChange={(event) => setResultGoal(event.target.value)}
            />
          </div>

          <div className="mt-5">
            <FieldLabel>行動目安</FieldLabel>
            <select
              className={selectClass}
              value={goalType}
              onChange={(event) => setGoalType(event.target.value as GoalType)}
            >
              <option value="none">設定しない</option>
              <option value="time">合計時間で決める</option>
              <option value="frequency">頻度で決める</option>
            </select>
          </div>

          {goalType === "time" ? (
            <div className="mt-5">
              <FieldLabel>目標時間</FieldLabel>
              <input
                className={inputClass}
                inputMode="numeric"
                placeholder="20"
                value={targetMinutes}
                onChange={(event) => setTargetMinutes(event.target.value)}
              />
              <p className="mt-2 text-xs text-soil">時間単位で入力します。</p>
            </div>
          ) : null}

          {goalType === "frequency" ? (
            <div className="mt-5">
              <FieldLabel>週あたりの回数</FieldLabel>
              <input
                className={inputClass}
                inputMode="numeric"
                placeholder="4"
                value={targetFrequency}
                onChange={(event) => setTargetFrequency(event.target.value)}
              />
            </div>
          ) : null}

          {error ? <p className="mt-4 text-sm text-soil">{error}</p> : null}
          <button
            className="mt-6 min-h-12 w-full rounded-md bg-moss px-4 text-sm font-semibold text-paper"
            disabled={saving || !title.trim()}
            onClick={save}
          >
            {saving ? "保存中" : "Coreを育て始める"}
          </button>
        </Card>
      </div>
    </main>
  );
}
