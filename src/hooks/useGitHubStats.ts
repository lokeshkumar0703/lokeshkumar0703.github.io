import { useEffect, useState } from 'react';

export interface RepoLiveMeta {
  name: string;
  stars: number;
  language: string | null;
  updatedLabel: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubLiveStats {
  loading: boolean;
  isLiveRepos: boolean;
  isLiveCalendar: boolean;
  publicRepoCount: number | null;
  reposByName: Record<string, RepoLiveMeta>;
  recentDays: ContributionDay[];
  total26Weeks: number | null;
}

const GITHUB_USERNAME = 'lokeshkumar0703';
const CACHE_KEY = 'lk_github_live_stats_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedPayload {
  timestamp: number;
  isLiveRepos: boolean;
  isLiveCalendar: boolean;
  publicRepoCount: number | null;
  reposByName: Record<string, RepoLiveMeta>;
  recentDays: ContributionDay[];
  total26Weeks: number | null;
}

function formatMonthYear(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function readCache(): CachedPayload | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: CachedPayload): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function useGitHubStats(): GitHubLiveStats {
  const [state, setState] = useState<GitHubLiveStats>(() => {
    const cached = typeof window !== 'undefined' ? readCache() : null;
    if (cached) {
      return {
        loading: false,
        isLiveRepos: cached.isLiveRepos,
        isLiveCalendar: cached.isLiveCalendar,
        publicRepoCount: cached.publicRepoCount,
        reposByName: cached.reposByName,
        recentDays: cached.recentDays,
        total26Weeks: cached.total26Weeks,
      };
    }
    return {
      loading: true,
      isLiveRepos: false,
      isLiveCalendar: false,
      publicRepoCount: null,
      reposByName: {},
      recentDays: [],
      total26Weeks: null,
    };
  });

  useEffect(() => {
    const cached = readCache();
    if (cached) return;

    const controller = new AbortController();

    async function fetchAll() {
      let isLiveRepos = false;
      let isLiveCalendar = false;
      let publicRepoCount: number | null = null;
      const reposByName: Record<string, RepoLiveMeta> = {};
      let recentDays: ContributionDay[] = [];
      let total26Weeks: number | null = null;

      const [reposResult, calResult] = await Promise.allSettled([
        fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=30&sort=updated`,
          { signal: controller.signal }
        ),
        fetch(
          `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
          { signal: controller.signal }
        ),
      ]);

      if (reposResult.status === 'fulfilled' && reposResult.value.ok) {
        try {
          const repos = (await reposResult.value.json()) as Array<{
            name: string;
            stargazers_count: number;
            language: string | null;
            pushed_at?: string;
            updated_at: string;
          }>;
          if (Array.isArray(repos)) {
            isLiveRepos = true;
            publicRepoCount = repos.length;
            for (const repo of repos) {
              reposByName[repo.name.toLowerCase()] = {
                name: repo.name,
                stars: repo.stargazers_count ?? 0,
                language: repo.language ?? null,
                updatedLabel: formatMonthYear(repo.pushed_at || repo.updated_at),
              };
            }
          }
        } catch {
          // Keep graceful fallback
        }
      }

      if (calResult.status === 'fulfilled' && calResult.value.ok) {
        try {
          const data = (await calResult.value.json()) as {
            contributions?: Array<{
              date: string;
              count: number;
              level: number;
            }>;
          };
          if (Array.isArray(data.contributions) && data.contributions.length >= 245) {
            const slice = data.contributions.slice(-245);
            recentDays = slice.map((d) => ({
              date: d.date,
              count: Number(d.count) || 0,
              level: Math.min(4, Math.max(0, Number(d.level) || 0)) as 0 | 1 | 2 | 3 | 4,
            }));
            total26Weeks = recentDays.reduce((acc, d) => acc + d.count, 0);
            isLiveCalendar = true;
          }
        } catch {
          // Keep graceful fallback
        }
      }

      if (controller.signal.aborted) return;

      const payload: CachedPayload = {
        timestamp: Date.now(),
        isLiveRepos,
        isLiveCalendar,
        publicRepoCount,
        reposByName,
        recentDays,
        total26Weeks,
      };

      if (isLiveRepos || isLiveCalendar) {
        writeCache(payload);
      }

      setState({
        loading: false,
        isLiveRepos,
        isLiveCalendar,
        publicRepoCount,
        reposByName,
        recentDays,
        total26Weeks,
      });
    }

    fetchAll();
    return () => controller.abort();
  }, []);

  return state;
}
