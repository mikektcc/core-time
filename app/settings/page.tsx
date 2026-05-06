"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { Card, Header } from "@/components/Ui";
import { supabase } from "@/lib/supabase";

const supportUrl = process.env.NEXT_PUBLIC_SUPPORT_URL || "https://ofuse.me/";
const feedbackUrl =
  process.env.NEXT_PUBLIC_FEEDBACK_URL || "https://forms.gle/";
const tanukiUrl = process.env.NEXT_PUBLIC_TANUKI_URL || "https://www.youtube.com/";

export default function SettingsPage() {
  const router = useRouter();

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <main>
      <Header title="設定" eyebrow="Settings" />
      <div className="space-y-4 px-5">
        <Card>
          <p className="text-sm font-semibold">Core Timeはβ版です</p>
          <p className="mt-2 text-sm leading-6 text-soil">
            全機能無料で公開しながら、初期ユーザーの声をもとに育てています。
          </p>
          <a
            href={feedbackUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-moss/20 px-4 text-sm font-semibold text-moss"
          >
            フィードバックを送る <ExternalLink size={16} />
          </a>
        </Card>

        <Card className="bg-gold/10">
          <p className="text-sm font-semibold">開発を応援する</p>
          <p className="mt-2 text-sm leading-6 text-soil">
            Core Timeは現在、全機能無料で公開しています。開発を応援していただける方は、投げ銭で支援できます。
          </p>
          <a
            href={supportUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-moss px-4 text-sm font-semibold text-paper"
          >
            応援リンクを開く <ExternalLink size={16} />
          </a>
          <p className="mt-3 text-xs text-soil">300円 / 500円 / 1,000円 / 3,000円など</p>
        </Card>

        <Card>
          <p className="text-sm font-semibold">たぬきのまなびや</p>
          <p className="mt-2 text-sm leading-6 text-soil">
            Core Timeは、たぬきのまなびやから生まれた実践ツールです。思考と成長のヒントをYouTube・noteで発信しています。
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

        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-moss/20 bg-paper px-4 text-sm font-semibold text-moss"
          onClick={logout}
        >
          <LogOut size={17} /> ログアウト
        </button>
      </div>
    </main>
  );
}
