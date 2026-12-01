import { createFileRoute } from "@tanstack/react-router";
import { ProgressRecords } from "@/components/data/LearningRecords";
import { progressOptions } from "@/services/queries";
import { LoadingRecords, RecordsError, MissingRecords } from "@/components/data/QueryStates";

export const Route = createFileRoute("/_authenticated/progress")({
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(progressOptions(context.user.id)); },
  pendingComponent: LoadingRecords,
  errorComponent: RecordsError,
  notFoundComponent: MissingRecords,
  head: () => ({
    meta: [
      { title: "Progress — Daily Hour" },
      { name: "description", content: "Progress in Daily Hour, your daily English practice." },
      { property: "og:title", content: "Progress — Daily Hour" },
      { property: "og:description", content: "Progress in Daily Hour." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressRecords,
});
