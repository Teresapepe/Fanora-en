"use client";

import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import FanTokenAmount from "@/components/common/FanTokenAmount";
import CheckInCalendar from "@/components/community/CheckInCalendar";
import UserAvatar from "@/components/profile/UserAvatar";
import UserIdentityLink from "@/components/profile/UserIdentityLink";
import { useAuth } from "@/components/providers/AuthProvider";
import { fanTaskCatalogByKey } from "@/data/fanora";
import { api } from "@/lib/api/client";
import type {
  CommunityPostSummary,
  DailyCheckInStatus,
  FanTask,
  FanTokenLedgerEntry,
  OfficialCommunity,
} from "@/lib/api/types";

const categoryLabels: Record<string, string> = {
  discussion: "Discussion",
  music: "Music",
  story: "Story",
  creation: "Co-Creation",
};
const TASK_PREVIEW_LIMIT = 4;

const taskModeLabels: Record<string, string> = {
  daily_check_in: "Daily Check-In",
  post_reply: "Reply & Engage",
  content_publish: "Co-Creation",
  page_action: "Exclusive Event",
  streak: "Streak Challenge",
  event_check_in: "Event Check-In",
  future: "Future Task",
};

function taskPreview(task: FanTask) {
  const catalog = task.presentation.catalog_key
    ? fanTaskCatalogByKey.get(task.presentation.catalog_key)
    : undefined;

  return {
    imageUrl: task.presentation.image_url || catalog?.imageSrc || "/img/fanora/activity-community.jpg",
    actionUrl:
      task.presentation.action_url ||
      catalog?.actionHref ||
      (task.target_post_id ? `/community/posts/${task.target_post_id}` : "/community/tasks"),
    order: catalog?.order ?? Number.MAX_SAFE_INTEGER,
  };
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.detail || "The request didn't complete. Please try again later.";
  }
  return error instanceof Error ? error.message : "The request didn't complete. Please try again later.";
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric" }).format(
    new Date(value),
  );
}

export default function CommunityHub() {
  const router = useRouter();
  const { user, status, refreshUser } = useAuth();
  const [community, setCommunity] = useState<OfficialCommunity | null>(null);
  const [posts, setPosts] = useState<CommunityPostSummary[]>([]);
  const [tasks, setTasks] = useState<FanTask[]>([]);
  const [checkIn, setCheckIn] = useState<DailyCheckInStatus | null>(null);
  const [ledger, setLedger] = useState<FanTokenLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const loadPublic = useCallback(async () => {
    const [communityResponse, postsResponse, tasksResponse] = await Promise.all([
      api.get<OfficialCommunity>("/community"),
      api.get<CommunityPostSummary[]>("/community/posts"),
      api.get<FanTask[]>("/tasks"),
    ]);
    setCommunity(communityResponse.data);
    setPosts(postsResponse.data);
    setTasks(tasksResponse.data);
  }, []);

  const loadPrivate = useCallback(async () => {
    if (!user) {
      setCheckIn(null);
      setLedger([]);
      return;
    }
    const requests: Promise<unknown>[] = [
      api.get<FanTask[]>("/tasks").then((response) => setTasks(response.data)),
      api
        .get<FanTokenLedgerEntry[]>("/fan-tokens/me/ledger?limit=6")
        .then((response) => setLedger(response.data)),
    ];
    if (user.is_official_member) {
      requests.push(
        api
          .get<DailyCheckInStatus>("/check-ins/me")
          .then((response) => setCheckIn(response.data)),
      );
    }
    await Promise.all(requests);
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        await loadPublic();
        if (!cancelled) setLoading(false);
      } catch (error) {
        if (!cancelled) {
          setNotice({ kind: "error", text: getErrorMessage(error) });
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [loadPublic]);

  useEffect(() => {
    if (status === "authenticated") void loadPrivate();
  }, [loadPrivate, status]);

  const joined = community?.joined || Boolean(user?.communities.some((item) => item.slug === "fanora-official"));
  const completedCount = useMemo(
    () => tasks.filter((task) => task.participation_status === "rewarded").length,
    [tasks],
  );
  const featuredTasks = useMemo(
    () => [...tasks]
      .sort((left, right) => taskPreview(left).order - taskPreview(right).order)
      .slice(0, TASK_PREVIEW_LIMIT),
    [tasks],
  );

  const join = async () => {
    if (!user) return;
    setAction("join");
    setNotice(null);
    try {
      const response = await api.post<OfficialCommunity>("/community/join");
      setCommunity(response.data);
      await refreshUser();
      await loadPrivate();
      setNotice({ kind: "success", text: "Joined the Fanora on-chain community, recorded to your fan identity." });
    } catch (error) {
      setNotice({ kind: "error", text: getErrorMessage(error) });
    } finally {
      setAction(null);
    }
  };

  const performCheckIn = async () => {
    setAction("check-in");
    setNotice(null);
    try {
      const response = await api.post<DailyCheckInStatus>("/check-ins");
      setCheckIn(response.data);
      await Promise.all([refreshUser(), loadPrivate()]);
      setNotice({
        kind: "success",
        text: response.data.already_checked_in
          ? "You've already checked in today. Come back tomorrow to continue your streak."
          : `Check-in successful, earned ${response.data.reward_fan_tokens} FAN.`,
      });
    } catch (error) {
      setNotice({ kind: "error", text: getErrorMessage(error) });
    } finally {
      setAction(null);
    }
  };

  const claimTask = async (task: FanTask) => {
    setAction(`task:${task.id}`);
    setNotice(null);
    try {
      const response = await api.post<FanTask>(`/tasks/${task.id}/claim`);
      setTasks((current) => current.map((item) => (item.id === task.id ? response.data : item)));
      setNotice({ kind: "success", text: "Task claimed. Reply to the target post, and it will complete instantly once posted." });
      router.push(taskPreview(response.data).actionUrl);
    } catch (error) {
      setNotice({ kind: "error", text: getErrorMessage(error) });
    } finally {
      setAction(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-light-base pt-36 dark:bg-jacarta-900">
        <div className="container flex min-h-[50vh] items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-accent/20 border-t-accent" />
        </div>
      </main>
    );
  }

  return (
    <main className="community-page-enter min-h-screen bg-[#F7F7FB] pb-24 pt-28 dark:bg-jacarta-900 md:pt-32">
      <section className="container">
        <div className="community-hero-enter relative overflow-hidden rounded-[2rem] bg-[#171A43] px-6 py-8 text-white shadow-2xl md:px-10 md:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(131,88,255,.55),transparent_34%),radial-gradient(circle_at_20%_90%,rgba(69,191,239,.22),transparent_28%)]" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              {/* <div className="mb-5 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg">
                  <Image src={community?.logo_url || "/img/logo.png"} alt="" width={120} height={40} className="h-auto w-full" />
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                  On-chain co-creation space
                </span>
              </div> */}
              <h1 className="font-display text-3xl font-semibold md:text-5xl">{community?.name}</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">{community?.description}</p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm text-white/65">
                <span><strong className="text-lg text-white">{community?.member_count || 0}</strong> members</span>
                <span><strong className="text-lg text-white">{community?.post_count || 0}</strong> posts</span>
                <span><strong className="text-lg text-white">{completedCount}</strong> tasks completed</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {!user ? (
                <Link href="/login" className="rounded-full bg-accent px-7 py-3.5 font-semibold text-white shadow-accent-volume transition-transform hover:-translate-y-0.5">
                  Log In and Join
                </Link>
              ) : !joined ? (
                <button onClick={() => void join()} disabled={action === "join"} className="rounded-full bg-accent px-7 py-3.5 font-semibold text-white shadow-accent-volume disabled:opacity-60">
                  {action === "join" ? "Joining…" : "Join On-Chain Community"}
                </button>
              ) : (
                <span className="rounded-full border border-green/35 bg-green/15 px-6 py-3 font-semibold text-green">✓ Joined Community</span>
              )}
              <Link href="#creation" className="rounded-full border border-white/20 bg-white/10 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/20">Browse Creations</Link>
            </div>
          </div>
        </div>

        {notice && (
          <div className={`community-notice-enter mt-6 rounded-2xl border px-5 py-4 text-sm font-semibold ${notice.kind === "success" ? "border-green/20 bg-green/10 text-green" : "border-red/20 bg-red/10 text-red"}`}>
            {notice.text}
          </div>
        )}

        <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <section id="check-in" className="community-section-enter community-section-enter--1 scroll-mt-32 overflow-hidden rounded-[2rem] bg-white shadow-sm dark:bg-jacarta-800">
              <div className="p-7 md:p-9">
                <p className="text-xs font-bold uppercase text-accent">Daily check-in</p>
                <h2 className="mt-3 font-display text-2xl font-semibold text-jacarta-700 dark:text-white">Daily Check-In</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-jacarta-500 dark:text-jacarta-300">Once per day, recorded by the server on Beijing time. Repeated clicks won't earn extra FAN, and there's a bonus reward for a 7-day streak.</p>

                <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <CheckInCalendar checkIn={checkIn} />
                  <div className="flex flex-col gap-4">
                    <div className="community-stat-card rounded-lg bg-jacarta-50 p-5 dark:bg-white/[.05]">
                      <p className="text-xs text-jacarta-400">Current Streak</p>
                      <p className="mt-2 font-display text-3xl font-semibold text-jacarta-700 dark:text-white">{checkIn?.streak_days || 0} days</p>
                      <p className="mt-2 text-xs leading-5 text-jacarta-400">Get a bonus reward for a 7-day streak</p>
                    </div>
                    <div className="community-stat-card rounded-lg bg-accent/10 p-5">
                      <p className="text-xs text-accent">Today's Reward</p>
                      <FanTokenAmount amount={checkIn?.reward_fan_tokens || 20} className="mt-2 font-display text-3xl font-semibold text-accent" />
                      <p className="mt-2 text-xs leading-5 text-accent/70">Automatically added to your FAN ledger after checking in</p>
                    </div>
                    <div className="mt-auto rounded-lg bg-[#101436] p-5 text-center text-white">
                      {!user ? (
                        <Link href="/login" className="community-motion-button block rounded-full bg-accent py-3.5 font-semibold">Log In to Check In</Link>
                      ) : !user.is_official_member ? (
                        <Link href="/membership/join" className="community-motion-button block rounded-full bg-accent py-3.5 font-semibold">Pay Dues to Unlock Check-In</Link>
                      ) : !joined ? (
                        <button onClick={() => void join()} className="community-motion-button w-full rounded-full bg-accent py-3.5 font-semibold">Join the Community First</button>
                      ) : (
                        <button
                          onClick={() => void performCheckIn()}
                          disabled={checkIn?.checked_in || action === "check-in"}
                          className="community-motion-button w-full rounded-full bg-accent py-3.5 font-semibold shadow-accent-volume disabled:bg-green disabled:shadow-none"
                        >
                          {action === "check-in" ? "Checking in…" : checkIn?.checked_in ? "✓ Checked In Today" : "Check In Now"}
                        </button>
                      )}
                      <p className="mt-3 text-xs leading-5 text-white/55">Check-in records and rewards are saved server-side</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section id="tasks" className="community-section-enter community-section-enter--2 scroll-mt-32 overflow-hidden rounded-[2rem] bg-[#101436] p-6 text-white shadow-[0_24px_60px_rgba(13,16,45,.2)] md:p-9">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-accent-light">Fan missions</p>
                  <h2 className="mt-3 font-display text-2xl font-semibold">Tasks</h2>
                  <p className="mt-2 text-sm text-white/55">FAN is automatically verified and awarded once you complete a genuine interaction.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-green/25 bg-green/10 px-4 py-2 text-xs font-semibold text-green">Auto-Verified</span>
                  <Link href="/community/leaderboard" className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-accent hover:bg-accent">
                    Leaderboard <span className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                  <Link href="/community/tasks" className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-accent hover:bg-accent">
                    More <span className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>
              <div className="mt-7 space-y-4">
                {featuredTasks.map((task, taskIndex) => {
                  const rewarded = task.participation_status === "rewarded";
                  const claimed = task.participation_status === "claimed";
                  const active = task.status === "published";
                  const view = taskPreview(task);
                  const taskAction = claimed || rewarded
                    ? view.actionUrl
                    : !user
                      ? "/login"
                      : !user.is_official_member
                        ? "/membership/join"
                        : null;
                  return (
                    <article key={task.id} style={{ animationDelay: `${taskIndex * 70}ms` }} className="community-list-item group grid min-h-36 grid-cols-[7.25rem_minmax(0,1fr)] overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#171B49] hover:border-accent/45 md:min-h-40 md:grid-cols-[9.5rem_minmax(0,1fr)]">
                      <div className="relative min-h-full overflow-hidden">
                        <Image
                          src={view.imageUrl}
                          alt={task.title}
                          fill
                          sizes="(max-width: 767px) 116px, 152px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex min-w-0 items-center gap-4 p-4 md:gap-6 md:p-5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-3 text-xs">
                            <span className={`font-semibold ${rewarded ? "text-green" : claimed ? "text-orange" : active ? "text-accent-light" : "text-white/40"}`}>
                              {rewarded ? "Completed" : claimed ? "In Progress" : active ? "Available" : "Coming Soon"}
                            </span>
                            <span className="text-white/35">{taskModeLabels[task.task_type] || task.task_type}</span>
                          </div>
                          <h3 className="mt-2 truncate font-display text-base font-semibold md:text-lg">{task.title}</h3>
                          <p className="mt-1 line-clamp-2 text-sm leading-5 text-white/55">{task.description}</p>
                          <div className="mt-3 flex items-center gap-3 text-xs text-white/40">
                            <FanTokenAmount amount={task.reward_fan_tokens} className="font-semibold text-accent-light" />
                            <span className="truncate">{task.target_post_title || "On-chain event task"}</span>
                          </div>
                        </div>
                        {taskAction ? (
                          <Link href={taskAction} aria-label={`Open task: ${task.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg text-white transition-colors hover:border-accent hover:bg-accent">
                            →
                          </Link>
                        ) : user && task.eligible ? (
                          <button onClick={() => void claimTask(task)} disabled={action === `task:${task.id}`} aria-label={`Claim task: ${task.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/60 text-lg text-accent-light transition-colors hover:bg-accent hover:text-white disabled:cursor-wait disabled:opacity-50">
                            {action === `task:${task.id}` ? "…" : "→"}
                          </button>
                        ) : !joined ? (
                          <button onClick={() => void join()} aria-label="Join on-chain community" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/60 text-lg text-accent-light transition-colors hover:bg-accent hover:text-white">
                            →
                          </button>
                        ) : (
                          <span title={task.unavailable_reason || "Task not currently claimable"} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/30">
                            −
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section id="creation" className="community-section-enter community-section-enter--3 scroll-mt-32 rounded-[2rem] bg-white p-7 shadow-sm dark:bg-jacarta-800 md:p-9">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Creation community</p>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-jacarta-700 dark:text-white">Creation Community</h2>
                  <p className="mt-2 text-sm text-jacarta-500 dark:text-jacarta-300">Share stories, playlists, and works, or join a post thread to complete tasks.</p>
                </div>
                <div className="flex items-center gap-3">
                  <Link href="/community/creations" className="group inline-flex items-center gap-2 rounded-full border border-accent/20 px-4 py-2 text-sm font-semibold text-accent transition-all hover:bg-accent hover:text-white">
                    More <span className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                  <Link href="/community/creations?composer=1" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">+ Publish Creation</Link>
                </div>
              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {posts.map((post, postIndex) => (
                  <article key={post.id} style={{ animationDelay: `${Math.min(postIndex, 7) * 65}ms` }} className="community-grid-card group relative overflow-hidden rounded-3xl border border-jacarta-100 dark:border-white/10">
                    <Link
                      href={`/community/posts/${post.id}`}
                      aria-label={`View creation: ${post.title}`}
                      className="absolute inset-0 z-10 rounded-3xl"
                    />
                    <div className="h-44 overflow-hidden bg-jacarta-100 dark:bg-jacarta-700">
                      {post.cover_url ? <Image src={post.cover_url} alt="" width={720} height={360} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="h-full bg-gradient-to-br from-accent/60 to-[#45BFEF]/40" />}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="rounded-full bg-accent/10 px-3 py-1 font-semibold text-accent">{categoryLabels[post.category] || post.category}</span>
                        <span className="text-jacarta-400">{post.reply_count} replies</span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-jacarta-700 transition-colors group-hover:text-accent dark:text-white">{post.title}</h3>
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-jacarta-500 dark:text-jacarta-300">{post.body_preview}</p>
                      <div className="mt-5 flex items-center gap-2">
                        <span className="relative z-20 inline-flex min-w-0">
                          <UserIdentityLink author={post.author} avatarClassName="h-7 w-7 rounded-full" nameClassName="text-xs font-semibold text-jacarta-500 dark:text-jacarta-300" compact />
                        </span>
                        <span className="ml-auto text-xs text-jacarta-400">{formatDate(post.updated_at)}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="community-sidebar-enter space-y-6">
            <section className="community-stat-card rounded-[2rem] bg-white p-6 shadow-sm dark:bg-jacarta-800">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-accent">Your progress</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-jacarta-700 dark:text-white">My Community Growth</h2>
              {user ? (
                <>
                  <div className="mt-5 flex items-center gap-3 rounded-2xl bg-jacarta-50 p-4 dark:bg-white/[.04]">
                    <UserAvatar avatarUrl={user.avatar_url} seed={user.id} displayName={user.display_name} className="h-11 w-11 rounded-full" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-jacarta-700 dark:text-white">{user.display_name || "Fanora User"}</p>
                      <p className="mt-1 text-xs text-jacarta-400">{user.level}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-accent/10 p-4"><p className="text-xs text-accent">Fan Token</p><FanTokenAmount amount={user.fan_token_balance} className="mt-1 font-display text-xl font-semibold text-accent" /></div>
                    <div className="rounded-2xl bg-green/10 p-4"><p className="text-xs text-green">Tasks Completed</p><p className="mt-1 font-display text-xl font-semibold text-green">{completedCount}</p></div>
                  </div>
                  <Link href="/profile" className="mt-4 block rounded-full border border-jacarta-100 py-3 text-center text-sm font-semibold text-jacarta-600 transition-colors hover:border-accent hover:text-accent dark:border-white/10 dark:text-white">View Full Identity</Link>
                </>
              ) : (
                <p className="mt-4 rounded-2xl bg-jacarta-50 p-4 text-sm leading-6 text-jacarta-500 dark:bg-white/[.04] dark:text-jacarta-300">Log in to view check-ins, task progress, and your FAN ledger.</p>
              )}
            </section>

            {user && (
              <section className="community-stat-card rounded-[2rem] bg-white p-6 shadow-sm dark:bg-jacarta-800">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-jacarta-700 dark:text-white">Recent FAN Activity</h2>
                  <span className="text-xs text-jacarta-400">Not directly editable</span>
                </div>
                <div className="mt-4 space-y-3">
                  {ledger.length ? ledger.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-3 rounded-2xl border border-jacarta-100 p-3 dark:border-white/10">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${entry.delta > 0 ? "bg-green/10 text-green" : "bg-red/10 text-red"}`}>{entry.delta > 0 ? "+" : "−"}</span>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-jacarta-700 dark:text-white">{entry.description}</p><p className="mt-1 text-xs text-jacarta-400">{formatDate(entry.created_at)}</p></div>
                      <FanTokenAmount amount={entry.delta} className={`text-sm font-semibold ${entry.delta > 0 ? "text-green" : "text-red"}`} />
                    </div>
                  )) : <p className="rounded-2xl bg-jacarta-50 p-4 text-sm text-jacarta-400 dark:bg-white/[.04]">Once you check in or complete a task, your activity will show up here.</p>}
                </div>
              </section>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
