"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { hasSupabaseEnv, supabase } from "@/lib/supabase";
import { inputClass } from "@/components/Ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setMessage("");
    if (password.length < 8) {
      setMessage("パスワードは8文字以上で入力してください。");
      return;
    }
    setLoading(true);
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    if (mode === "signup" && !result.data.session) {
      setMessage("確認メールを送信しました。メール内のリンクから登録を完了してください。");
      return;
    }

    router.replace("/");
  }

  return (
    <main className="min-h-screen bg-cream px-5 py-10 text-bark">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            Core Time
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-normal text-moss">
            今日の核に、時間を戻す。
          </h1>
          <p className="mt-4 text-sm leading-7 text-soil">
            自分の成長に集中した時間を記録する、短期目標のための静かなログアプリです。
          </p>
        </div>

        <section className="rounded-lg border border-moss/10 bg-paper p-5 shadow-soft">
          {!hasSupabaseEnv ? (
            <p className="mb-4 rounded-md bg-gold/10 p-3 text-sm leading-6 text-soil">
              `.env.local` にSupabaseのURLとAnon Keyを設定するとログインできます。
            </p>
          ) : null}
          <div>
            <label className="text-sm font-semibold">メールアドレス</label>
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="mt-4">
            <label className="text-sm font-semibold">パスワード</label>
            <input
              className={inputClass}
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <p className="mt-2 text-xs text-soil">8文字以上</p>
          </div>
          {message ? <p className="mt-4 text-sm leading-6 text-soil">{message}</p> : null}
          <button
            className="mt-5 min-h-12 w-full rounded-md bg-moss px-4 text-sm font-semibold text-paper"
            disabled={loading || !email || !password}
            onClick={submit}
          >
            {loading ? "送信中" : mode === "login" ? "ログイン" : "新規登録"}
          </button>
          <button
            className="mt-3 min-h-12 w-full rounded-md border border-moss/20 px-4 text-sm font-semibold text-moss"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMessage("");
            }}
          >
            {mode === "login" ? "新規登録へ切り替え" : "ログインへ戻る"}
          </button>
        </section>
      </div>
    </main>
  );
}
