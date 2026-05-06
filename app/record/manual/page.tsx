"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, FieldLabel, Header, inputClass, selectClass, textareaClass } from "@/components/Ui";
import { supabase } from "@/lib/supabase";
import { useCoreData } from "@/lib/useCoreData";

export default function ManualRecordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCore = searchParams.get("core") ?? "";
  const { user, cores } = useCoreData();
  const activeCores = cores.filter((core) => core.status === "active");
  const [coreId, setCoreId] = useState(selectedCore);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("25");
  const [focusLevel, setFocusLevel] = useState("7");
  const [note, setNote] = useState("");
  const [recordedDate, setRecordedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const durationOptions = useMemo(
    () => [5, 10, 15, 20, 25, 30, 45, 60, 90, 120, 180],
    []
  );

  async function save() {
    if (!user || !title.trim()) return;
    setSaving(true);
    setError("");
    const recordedAt = new Date(`${recordedDate}T12:00:00`).toISOString();
    const { error: saveError } = await supabase.from("sessions").insert({
      user_id: user.id,
      core_id: coreId || null,
      title: title.trim(),
      duration_minutes: Number(duration),
      focus_level: Number(focusLevel),
      note: note.trim() || null,
      record_type: "manual",
      recorded_at: recordedAt
    });
    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    router.push(coreId ? `/cores/${coreId}` : "/");
  }

  return (
    <main>
      <Header title="あとから記録" eyebrow="Log" />
      <div className="px-5">
        <Card>
          <div>
            <FieldLabel>Core</FieldLabel>
            <select
              className={selectClass}
              value={coreId}
              onChange={(event) => setCoreId(event.target.value)}
            >
              <option value="">フリーで記録</option>
              {activeCores.map((core) => (
                <option key={core.id} value={core.id}>
                  {core.title}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <FieldLabel>取り組み内容</FieldLabel>
            <input
              className={inputClass}
              placeholder="Chapter 2 長文問題"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>時間</FieldLabel>
              <select
                className={selectClass}
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
              >
                {durationOptions.map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {minutes}分
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>集中度</FieldLabel>
              <select
                className={selectClass}
                value={focusLevel}
                onChange={(event) => setFocusLevel(event.target.value)}
              >
                {Array.from({ length: 10 }, (_, index) => index + 1).map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <FieldLabel>記録日</FieldLabel>
            <input
              className={inputClass}
              type="date"
              value={recordedDate}
              onChange={(event) => setRecordedDate(event.target.value)}
            />
          </div>

          <div className="mt-5">
            <FieldLabel>メモ</FieldLabel>
            <textarea
              className={textareaClass}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="気づきや次に活かしたいこと"
            />
          </div>

          {error ? <p className="mt-4 text-sm text-soil">{error}</p> : null}
          <button
            className="mt-6 min-h-12 w-full rounded-md bg-moss px-4 text-sm font-semibold text-paper"
            disabled={saving || !title.trim()}
            onClick={save}
          >
            {saving ? "保存中" : "集中記録を保存"}
          </button>
        </Card>
      </div>
    </main>
  );
}
