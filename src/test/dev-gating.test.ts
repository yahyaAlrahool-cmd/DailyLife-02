import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildLevelCatalog } from "@/lib/path-catalog";
import {
  getLearningPathState,
  getStages,
  isLearningPathEnabled,
  resetMockLearningPath,
  resolveLearningPathEnabled,
  unlockAllMockStages,
} from "@/services/learningPath";
import { isDevUnlimitedSessionsEnabled, resolveDevUnlimitedSessions } from "@/services/sessions";

beforeEach(() => {
  resetMockLearningPath();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Learning Path DEV vs production gating", () => {
  it("enables Learning Path by default in DEV even without VITE_ENABLE_LEARNING_PATH_MOCK", () => {
    expect(resolveLearningPathEnabled({ DEV: true, VITE_ENABLE_LEARNING_PATH_MOCK: undefined })).toBe(
      true,
    );
    expect(resolveLearningPathEnabled({ DEV: true, VITE_ENABLE_LEARNING_PATH_MOCK: "false" })).toBe(
      true,
    );
    expect(isLearningPathEnabled()).toBe(true);
  });

  it("requires explicit VITE_ENABLE_LEARNING_PATH_MOCK=true in production builds (DEV=false)", () => {
    expect(
      resolveLearningPathEnabled({ DEV: false, VITE_ENABLE_LEARNING_PATH_MOCK: undefined }),
    ).toBe(false);
    expect(resolveLearningPathEnabled({ DEV: false, VITE_ENABLE_LEARNING_PATH_MOCK: "false" })).toBe(
      false,
    );
    expect(resolveLearningPathEnabled({ DEV: false, VITE_ENABLE_LEARNING_PATH_MOCK: "true" })).toBe(
      true,
    );
    expect(resolveLearningPathEnabled({ DEV: false, VITE_ENABLE_LEARNING_PATH_MOCK: true })).toBe(
      true,
    );
  });
});

describe("Session daily bypass DEV gating", () => {
  it("enables unlimited sessions only when BOTH DEV=true and VITE_DEV_UNLIMITED_SESSIONS=true", () => {
    expect(resolveDevUnlimitedSessions({ DEV: true, VITE_DEV_UNLIMITED_SESSIONS: undefined })).toBe(
      false,
    );
    expect(resolveDevUnlimitedSessions({ DEV: true, VITE_DEV_UNLIMITED_SESSIONS: "false" })).toBe(
      false,
    );
    expect(resolveDevUnlimitedSessions({ DEV: true, VITE_DEV_UNLIMITED_SESSIONS: "true" })).toBe(
      true,
    );
    expect(resolveDevUnlimitedSessions({ DEV: false, VITE_DEV_UNLIMITED_SESSIONS: "true" })).toBe(
      false,
    );
  });

  it("reads VITE_DEV_UNLIMITED_SESSIONS via isDevUnlimitedSessionsEnabled in DEV", () => {
    vi.stubEnv("VITE_DEV_UNLIMITED_SESSIONS", "false");
    expect(isDevUnlimitedSessionsEnabled()).toBe(false);

    vi.stubEnv("VITE_DEV_UNLIMITED_SESSIONS", "true");
    expect(isDevUnlimitedSessionsEnabled()).toBe(true);
  });
});

describe("DEV unlock all stages helper", () => {
  it("unlocks A1-B2 levels in DEV and restores normal locks on reset", () => {
    const initialCatalog = buildLevelCatalog(getLearningPathState(), getStages());
    expect(initialCatalog.find((l) => l.level === "A2")?.unlocked).toBe(false);
    expect(initialCatalog.find((l) => l.level === "B2")?.unlocked).toBe(false);

    const unlockedState = unlockAllMockStages();
    const unlockedCatalog = buildLevelCatalog(unlockedState, getStages());
    expect(unlockedCatalog.every((l) => l.unlocked)).toBe(true);
    expect(
      unlockedCatalog
        .find((l) => l.level === "A2")
        ?.tiles.find((t) => t.id === "A2-1")?.state,
    ).toBe("available");

    const resetState = resetMockLearningPath();
    const resetCatalog = buildLevelCatalog(resetState, getStages());
    expect(resetCatalog.find((l) => l.level === "A2")?.unlocked).toBe(false);
  });
});
