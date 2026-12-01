import { evaluateStageTestPass, type LearningPathState } from "@/services/learningPath";
import type { PathLevel, StageDefinition } from "@/services/learningPath.schemas";

export const PATH_LEVELS: readonly PathLevel[] = ["A1", "A2", "B1", "B2"];

export type StageIconKind =
  | "requests"
  | "clock"
  | "home"
  | "compass"
  | "layers"
  | "book"
  | "briefcase"
  | "map"
  | "message"
  | "file"
  | "wrench"
  | "mic"
  | "scale"
  | "sliders"
  | "headphones"
  | "award";

export type StageTileState = "locked" | "available" | "in_progress" | "completed";

export type StageGridTile = {
  id: string;
  level: PathLevel;
  numberLabel: string;
  shortTitle: string;
  description: string;
  icon: StageIconKind;
  state: StageTileState;
  isCurrent: boolean;
  isFirstTouch: boolean;
  completedUnits: number;
  totalUnits: number;
  passPct: number | null;
  lockReason: string | null;
  hasPlayableStage: boolean;
};

export type LevelCatalogSummary = {
  level: PathLevel;
  label: string;
  subtitle: string;
  unlocked: boolean;
  lockReason: string | null;
  tiles: StageGridTile[];
};

const LEVEL_ORDER: Record<PathLevel, number> = {
  A1: 0,
  A2: 1,
  B1: 2,
  B2: 3,
};

type StageCatalogItem = {
  id: string;
  level: PathLevel;
  numberLabel: string;
  shortTitle: string;
  description: string;
  icon: StageIconKind;
  defaultTotalUnits: number;
  prerequisiteLabel: string;
};

const LEVEL_META: Record<
  PathLevel,
  { label: string; subtitle: string; unlockAfter: string | null }
> = {
  A1: { label: "A1", subtitle: "Foundations & everyday survival", unlockAfter: null },
  A2: {
    label: "A2",
    subtitle: "Routines, past stories & word families",
    unlockAfter: "Complete A1 first",
  },
  B1: {
    label: "B1",
    subtitle: "Opinions, summaries & work calls",
    unlockAfter: "Complete A2 first",
  },
  B2: { label: "B2", subtitle: "Nuance, arguments & fluency", unlockAfter: "Complete B1 first" },
};

const STAGE_CATALOG: readonly StageCatalogItem[] = [
  // A1
  {
    id: "A1-1",
    level: "A1",
    numberLabel: "01",
    shortTitle: "Everyday Needs",
    description: "Polite requests, 16 core words, market story & stage check.",
    icon: "requests",
    defaultTotalUnits: 13,
    prerequisiteLabel: "",
  },
  {
    id: "A1-2",
    level: "A1",
    numberLabel: "02",
    shortTitle: "Daily Routines",
    description: "Morning habits, telling time, and frequency blocks.",
    icon: "clock",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 01 first",
  },
  {
    id: "A1-3",
    level: "A1",
    numberLabel: "03",
    shortTitle: "Home & Places",
    description: "Rooms, neighborhood directions, and asking where things are.",
    icon: "home",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 02 first",
  },
  {
    id: "A1-4",
    level: "A1",
    numberLabel: "04",
    shortTitle: "Food & Travel",
    description: "Ordering meals, short trips, and simple plans.",
    icon: "compass",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 03 first",
  },
  // A2
  {
    id: "A2-1",
    level: "A2",
    numberLabel: "01",
    shortTitle: "Habits & Word Families",
    description: "Affix families (-able, -er, -ful, -less) and intermediate blocks.",
    icon: "layers",
    defaultTotalUnits: 1,
    prerequisiteLabel: "Complete A1 first",
  },
  {
    id: "A2-2",
    level: "A2",
    numberLabel: "02",
    shortTitle: "Past Stories",
    description: "Narrating yesterday, past simple verbs, and short reflections.",
    icon: "book",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 01 first",
  },
  {
    id: "A2-3",
    level: "A2",
    numberLabel: "03",
    shortTitle: "Work & Plans",
    description: "Schedules, polite invitations, and future intentions.",
    icon: "briefcase",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 02 first",
  },
  {
    id: "A2-4",
    level: "A2",
    numberLabel: "04",
    shortTitle: "City & Directions",
    description: "Comparing places, transit instructions, and longer reading.",
    icon: "map",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 03 first",
  },
  // B1
  {
    id: "B1-1",
    level: "B1",
    numberLabel: "01",
    shortTitle: "Opinions & Reasons",
    description: "Explaining preferences and linking ideas clearly.",
    icon: "message",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Complete A2 first",
  },
  {
    id: "B1-2",
    level: "B1",
    numberLabel: "02",
    shortTitle: "News & Summaries",
    description: "Capturing main points from short talks and articles.",
    icon: "file",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 01 first",
  },
  {
    id: "B1-3",
    level: "B1",
    numberLabel: "03",
    shortTitle: "Problem Solving",
    description: "Conditionals, troubleshooting, and clarifying questions.",
    icon: "wrench",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 02 first",
  },
  {
    id: "B1-4",
    level: "B1",
    numberLabel: "04",
    shortTitle: "Meetings & Calls",
    description: "Natural turn-taking and concise written follow-ups.",
    icon: "mic",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 03 first",
  },
  // B2
  {
    id: "B2-1",
    level: "B2",
    numberLabel: "01",
    shortTitle: "Structured Arguments",
    description: "Weighing trade-offs and supporting claims with evidence.",
    icon: "scale",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Complete B1 first",
  },
  {
    id: "B2-2",
    level: "B2",
    numberLabel: "02",
    shortTitle: "Nuance & Tone",
    description: "Register shifts, hedging, and idiomatic precision.",
    icon: "sliders",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 01 first",
  },
  {
    id: "B2-3",
    level: "B2",
    numberLabel: "03",
    shortTitle: "Articles & Talks",
    description: "Rapid listening comprehension and synthesis writing.",
    icon: "headphones",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 02 first",
  },
  {
    id: "B2-4",
    level: "B2",
    numberLabel: "04",
    shortTitle: "Fluency Synthesis",
    description: "Sustained speaking and B2 mastery evaluation.",
    icon: "award",
    defaultTotalUnits: 13,
    prerequisiteLabel: "Pass stage 03 first",
  },
];

export function mapStageOrBandToPathLevel(code: string): PathLevel {
  if (code.startsWith("B2")) return "B2";
  if (code.startsWith("B1")) return "B1";
  if (code.startsWith("A2")) return "A2";
  return "A1";
}

export function resolvePlacedLevel(state: LearningPathState): PathLevel {
  if (state.placementAttempt) {
    return mapStageOrBandToPathLevel(state.placementAttempt.overallStartStage);
  }
  return mapStageOrBandToPathLevel(state.activeStageId);
}

export function buildLevelCatalog(
  state: LearningPathState,
  liveStages: readonly StageDefinition[],
): LevelCatalogSummary[] {
  const placedLevel = resolvePlacedLevel(state);
  const liveById = new Map(liveStages.map((s) => [s.id, s]));

  const devUnlockAll = import.meta.env.DEV === true && state.devUnlockAllStages === true;

  // Unlock next level if A1-1 stage test passed
  const a1First = liveById.get("A1-1");
  const a1Passed = a1First ? evaluateStageTestPass(state.unitScores, a1First).passed : false;
  const maxUnlockedOrder = devUnlockAll
    ? LEVEL_ORDER.B2
    : Math.max(
        LEVEL_ORDER[placedLevel],
        LEVEL_ORDER[mapStageOrBandToPathLevel(state.activeStageId)],
        a1Passed ? LEVEL_ORDER.A2 : LEVEL_ORDER.A1,
      );

  return PATH_LEVELS.map((level) => {
    const unlocked = devUnlockAll || LEVEL_ORDER[level] <= maxUnlockedOrder;
    const meta = LEVEL_META[level];
    const items = STAGE_CATALOG.filter((item) => item.level === level);

    const tiles: StageGridTile[] = items.map((item) => {
      const liveStage = liveById.get(item.id);
      if (!unlocked) {
        return {
          id: item.id,
          level,
          numberLabel: item.numberLabel,
          shortTitle: item.shortTitle,
          description: item.description,
          icon: item.icon,
          state: "locked",
          isCurrent: false,
          isFirstTouch: false,
          completedUnits: 0,
          totalUnits: item.defaultTotalUnits,
          passPct: null,
          lockReason: item.numberLabel === "01" ? meta.unlockAfter : item.prerequisiteLabel,
          hasPlayableStage: Boolean(liveStage),
        };
      }

      if (!liveStage) {
        return {
          id: item.id,
          level,
          numberLabel: item.numberLabel,
          shortTitle: item.shortTitle,
          description: item.description,
          icon: item.icon,
          state: "locked",
          isCurrent: false,
          isFirstTouch: false,
          completedUnits: 0,
          totalUnits: item.defaultTotalUnits,
          passPct: null,
          lockReason: devUnlockAll
            ? "Mock content not added yet"
            : item.prerequisiteLabel || "Unlock previous stage first",
          hasPlayableStage: false,
        };
      }

      const visibleUnits = liveStage.units.filter(
        (u) => !(liveStage.level === "A1" && u.kind === "word_family"),
      );
      const completedUnits = visibleUnits.filter((u) => u.completed).length;
      const totalUnits = visibleUnits.length;
      const testSummary = evaluateStageTestPass(state.unitScores, liveStage);

      let tileState: StageTileState = "available";
      if (testSummary.completedAll && testSummary.passed) {
        tileState = "completed";
      } else if (state.activeStageId === liveStage.id || completedUnits > 0) {
        tileState = "in_progress";
      }

      return {
        id: liveStage.id,
        level,
        numberLabel: item.numberLabel,
        shortTitle: item.shortTitle,
        description: item.description,
        icon: item.icon,
        state: tileState,
        isCurrent: state.activeStageId === liveStage.id && tileState !== "completed",
        isFirstTouch: completedUnits === 0 && tileState === "in_progress",
        completedUnits,
        totalUnits,
        passPct: testSummary.completedAll ? testSummary.overallPct : null,
        lockReason: null,
        hasPlayableStage: true,
      };
    });

    return {
      level,
      label: meta.label,
      subtitle: meta.subtitle,
      unlocked,
      lockReason: unlocked ? null : meta.unlockAfter,
      tiles,
    };
  });
}
