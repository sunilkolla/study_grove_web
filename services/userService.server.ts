import "server-only";

import { cookies } from "next/headers";
import {
  parsePersistedProfile,
  USER_PROFILE_COOKIE,
} from "@/lib/userProfilePersist";
import type { UserStats } from "@/types";
import {
  applyProfileUpdateServer,
  loadUserStatsBaseServer,
} from "./profilePersistence.server";

async function mergePersistedProfileServer(
  stats: UserStats,
): Promise<UserStats> {
  const jar = await cookies();
  const raw = jar.get(USER_PROFILE_COOKIE)?.value;
  const persisted = parsePersistedProfile(
    raw ? decodeURIComponent(raw) : null,
  );
  if (persisted) {
    return applyProfileUpdateServer(persisted.yearGroup, persisted.examBoard);
  }
  return stats;
}

export async function fetchUserStats(): Promise<UserStats> {
  const base = await loadUserStatsBaseServer();
  return mergePersistedProfileServer(base);
}