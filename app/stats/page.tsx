"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, Header } from "@/components/Ui";
import { formatDateJP, formatMinutes } from "@/lib/dates";
import { useCoreData } from "@/lib/useCoreData";

type Range = "7" | "30" | "all";

export default function StatsPage() {
  const { cores, sessions } = useCoreData();
  const [range, setRange] = useState<Range>("7");
  const filtered = useMemo(() => {
    if (range === "all") return sessions;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(range) + 1);
    cutoff.setHours(0, 0, 0, 0);
    return sessions.filter((session) => new Date(session.recorded_at) >= cutoff);
  }, [range, sessions]);

  const daily = useMemo(() => {
    const map = new Map<string, { date: string; minutes: number; score: number; focusSum: number; count: number }>();
    filtered.forEach((session) => {
      const date = session.recorded_at.slice(0, 10);
      const current = map.get(date) ?? { date, minutes: 0, score: 0, focusSum: 0, count: 0 };
      current.minutes += session.duration_minutes;
      current.score += session.duration_minutes * session.focus_level;
      current.focusSum += session.focus_level;
      current.count += 1;
      map.set(date, current);
    });
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        date: formatDateJP(item.date),
        minutes: item.minutes,
        score: item.score,
        focus: Number((item.focusSum / item.count).toFixed(1))
      }));
  }, [filtered]);

  const byCore = useMemo(() => {
    return cores
      .map((core) => ({
        name: core.title.length > 8 ? `${core.title.slice(0, 8)}...` : core.title,
        minutes: filtered
          .filter((session) => session.core_id === core.id)
          .reduce((sum, session) => sum + session.duration_minutes, 0)
      }))
      .filter((item) => item.minutes > 0);
  }, [cores, filtered]);

  return (
    <main>
      <Header title="積み上げを見る" eyebrow="Stats" />
      <div className="space-y-4 px-5">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["7", "7日"],
            ["30", "30日"],
            ["all", "全期間"]
          ].map(([value, label]) => (
            <button
              key={value}
              className={`min-h-11 rounded-md text-sm font-semibold ${
                range === value ? "bg-moss text-paper" : "bg-paper text-moss"
              }`}
              onClick={() => setRange(value as Range)}
            >
              {label}
            </button>
          ))}
        </div>

        <ChartCard title="日別集中時間">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4D9C9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value) => formatMinutes(Number(value))} />
              <Bar dataKey="minutes" fill="#1F4D3A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Core別集中時間">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byCore}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4D9C9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value) => formatMinutes(Number(value))} />
              <Bar dataKey="minutes" fill="#C89432" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="集中度推移">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4D9C9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[1, 10]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="focus" stroke="#1F4D3A" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Core Score推移">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4D9C9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#C89432" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </main>
  );
}

function ChartCard({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <h2 className="mb-4 text-base font-bold">{title}</h2>
      {children}
    </Card>
  );
}
