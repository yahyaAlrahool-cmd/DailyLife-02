import { createFileRoute } from "@tanstack/react-router";
import { WordsManager } from "@/components/words/WordsManager";
import { wordsOptions, phrasesOptions } from "@/services/queries";
import { LoadingRecords, RecordsError, MissingRecords } from "@/components/data/QueryStates";

export const Route = createFileRoute("/_authenticated/words")({
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(wordsOptions(context.user.id)), context.queryClient.ensureQueryData(phrasesOptions(context.user.id))]); },
  pendingComponent: LoadingRecords,
  errorComponent: RecordsError,
  notFoundComponent: MissingRecords,
  head: () => ({
    meta: [
      { title: "Words — Daily Hour" },
      { name: "description", content: "Words in Daily Hour, your daily English practice." },
      { property: "og:title", content: "Words — Daily Hour" },
      { property: "og:description", content: "Words in Daily Hour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WordsManager,
});
