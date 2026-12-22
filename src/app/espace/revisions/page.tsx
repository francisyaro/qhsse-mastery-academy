import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  FlashcardDeck,
  type FlashcardView,
} from "@/features/adaptive/components/flashcard-deck";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Révisions (répétition espacée)" };

async function loadRevisionDeck(userId: string) {
  const supabase = await createClient();
  const [{ data: cards }, { data: schedules }] = await Promise.all([
    supabase.from("flashcards").select("id, code, front, back, source_code").order("code"),
    supabase
      .from("revision_schedules")
      .select("flashcard_id, interval_days, repetitions, next_review_at")
      .eq("user_id", userId),
  ]);

  const schedByCard = new Map((schedules ?? []).map((s) => [s.flashcard_id, s]));
  const nowMs = Date.now();

  const views: FlashcardView[] = (cards ?? []).map((c) => {
    const s = schedByCard.get(c.id);
    const isDue = !s || new Date(s.next_review_at).getTime() <= nowMs;
    return {
      id: c.id,
      code: c.code,
      front: c.front,
      back: c.back,
      sourceCode: c.source_code,
      intervalDays: s?.interval_days ?? 0,
      repetitions: s?.repetitions ?? 0,
      isDue,
    };
  });

  return { views, scheduledCount: schedules?.length ?? 0 };
}

export default async function RevisionsPage() {
  const ctx = await requireAuthenticatedUser();
  const { views, scheduledCount } = await loadRevisionDeck(ctx.userId);

  const dueCount = views.filter((v) => v.isDue).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Révisions &amp; cartes de mémorisation</h1>
        <p className="text-sm text-muted-foreground">
          Algorithme de répétition espacée SM-2 pour consolider durablement le vocabulaire, les
          formules et les principes QHSSE.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Cartes à réviser</p>
          <p className="text-2xl font-bold">{dueCount}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Total des cartes</p>
          <p className="text-2xl font-bold">{views.length}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Déjà planifiées</p>
          <p className="text-2xl font-bold">{scheduledCount}</p>
        </Card>
      </div>

      <FlashcardDeck cards={views} />
    </div>
  );
}
