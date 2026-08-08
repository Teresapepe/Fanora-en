export type FanTaskMode =
  | "daily_check_in"
  | "post_reply"
  | "content_publish"
  | "page_action"
  | "streak"
  | "event_check_in"
  | "future";

export type FanTaskCatalogItem = {
  key: string;
  order: number;
  imageSrc: string;
  title: string;
  summary: string;
  meta: string;
  category: "daily" | "discussion" | "music" | "creation" | "event" | "identity" | "special";
  mode: FanTaskMode;
  fanTokenReward: number;
  rewardLabel: string | null;
  interactionPrompt: string;
  actionHref: string;
  actionLabel: string;
  missionDetail: string;
  missionStatus: "In Progress" | "Starting Soon";
  featuredActivity?: boolean;
  featuredMission?: boolean;
  special?: boolean;
};

export const fanTaskCatalog: FanTaskCatalogItem[] = [
  {
    key: "daily-check-in", order: 1, imageSrc: "/img/fanora/activity-checkin.jpg", title: "Daily Fans Club Check-In",
    summary: "Check in with the community once a day — stay active for seven days straight to trigger a bonus reward.", meta: "Daily Interaction · Streak Check-In", category: "daily", mode: "daily_check_in",
    fanTokenReward: 20, rewardLabel: null, interactionPrompt: "Come back and check in every day — 7 days in a row earns an extra reward", actionHref: "/community#check-in", actionLabel: "Check In",
    missionDetail: "Daily Interaction", missionStatus: "In Progress", featuredMission: true,
  },
  {
    key: "fear-and-dreams", order: 2, imageSrc: "/img/fanora/activity-concert.jpg", title: "FEAR and DREAMS Memorial Ticket Task",
    summary: "Visit the dedicated memorial page to check in for the concert and build eligibility to claim the NFT memorial ticket.", meta: "Recent Activity · Concert Memorial", category: "event", mode: "page_action",
    fanTokenReward: 500, rewardLabel: null, interactionPrompt: "Leave your memory of the show to activate memorial ticket eligibility", actionHref: "/community/tasks/fear-and-dreams", actionLabel: "Go to Memorial Ticket Page",
    missionDetail: "Special Task", missionStatus: "In Progress", featuredActivity: true, featuredMission: true, special: true,
  },
  {
    key: "new-song-listening", order: 3, imageSrc: "/img/fanora/activity-music.jpg", title: "Listen to the New Song 7 Days in a Row",
    summary: "Join the group listen and log your daily impressions to keep the playlist discussion going.", meta: "Online Activity · Seven-Day Listen-Along", category: "music", mode: "streak",
    fanTokenReward: 120, rewardLabel: null, interactionPrompt: "Log your listening impressions daily to keep the playlist discussion going", actionHref: "/community/creations?category=music", actionLabel: "View Listen-Along Plan",
    missionDetail: "Streak Task", missionStatus: "Starting Soon", featuredActivity: true, featuredMission: true,
  },
  {
    key: "share-your-song", order: 4, imageSrc: "/img/fanora/activity-community.jpg", title: "Share the Song That Got You Hooked",
    summary: "Reply with the song and story that first moved you, and connect with fans who share similar memories through music.", meta: "Community Interaction · Story Reply", category: "discussion", mode: "post_reply",
    fanTokenReward: 80, rewardLabel: null, interactionPrompt: "Start a conversation with a song and meet fans with similar memories", actionHref: "/community/posts/00000000-0000-0000-0000-000000000003", actionLabel: "Share a Song",
    missionDetail: "Community Interaction", missionStatus: "In Progress", featuredMission: true,
  },
  {
    key: "fan-story", order: 5, imageSrc: "/img/fanora/activity-community.jpg", title: "Fan Story Photo & Text Collection",
    summary: "Publish a story or co-created content to preserve genuine moments from your long-term fandom in the community.", meta: "Community Co-Creation · Submissions Open", category: "creation", mode: "content_publish",
    fanTokenReward: 180, rewardLabel: null, interactionPrompt: "Preserve fan memories with photos and text, and contribute quality content to the community", actionHref: "/community/creations?composer=1", actionLabel: "Publish Fan Story",
    missionDetail: "Quality Content Bonus", missionStatus: "In Progress", featuredActivity: true, featuredMission: true,
  },
  {
    key: "anniversary-wishes", order: 6, imageSrc: "/img/fanora/activity-badge.jpg", title: "Anniversary Wishes Co-Creation",
    summary: "Post anniversary wishes or visual inspiration and work with the community to complete a commemorative piece.", meta: "Limited-Time Activity · Anniversary Co-Creation", category: "creation", mode: "content_publish",
    fanTokenReward: 150, rewardLabel: null, interactionPrompt: "Co-create anniversary content so every wish gets seen", actionHref: "/community/creations?composer=1", actionLabel: "Join Anniversary Co-Creation",
    missionDetail: "Limited-Time Co-Creation", missionStatus: "In Progress", featuredMission: true,
  },
  {
    key: "classic-lyrics-chain", order: 7, imageSrc: "/img/fanora/activity-music.jpg", title: "Classic Lyrics Chain",
    summary: "Reply with a lyric or the next line that comes to mind, and invite more fans to keep the chain going.", meta: "Community Challenge · Lyrics Interaction", category: "music", mode: "post_reply",
    fanTokenReward: 60, rewardLabel: null, interactionPrompt: "Reply with a lyric and invite the next fan to continue the chain", actionHref: "/community/posts/00000000-0000-0000-0000-000000000004", actionLabel: "Join the Lyrics Chain",
    missionDetail: "Community Challenge", missionStatus: "In Progress", featuredMission: true,
  },
  {
    key: "core-fan-identity", order: 8, imageSrc: "/img/fanora/activity-badge.jpg", title: "Core Fan Identity Profile",
    summary: "Complete your fan profile and link your interaction history to prepare for future automatic identity verification.", meta: "Identity Growth · Coming Soon", category: "identity", mode: "future",
    fanTokenReward: 300, rewardLabel: null, interactionPrompt: "Complete your authentic fan profile to build a verifiable record for identity growth", actionHref: "/profile", actionLabel: "View Identity Profile",
    missionDetail: "Identity Growth", missionStatus: "Starting Soon", featuredMission: true,
  },
  {
    key: "city-checkin", order: 9, imageSrc: "/img/fanora/activity-checkin.jpg", title: "City Fan Meetup Check-In",
    summary: "Reserve location and on-site verification for offline events — once open, you can claim event points.", meta: "Offline Activity · Limited Spots", category: "event", mode: "event_check_in",
    fanTokenReward: 300, rewardLabel: null, interactionPrompt: "Meet up in person and leave a record of the city fan event", actionHref: "/community/tasks", actionLabel: "Waiting for Activity to Open",
    missionDetail: "Offline Activity", missionStatus: "Starting Soon", featuredActivity: true,
  },
  {
    key: "anniversary-badge", order: 10, imageSrc: "/img/fanora/activity-badge.jpg", title: "Anniversary Limited Badge Unlock",
    summary: "Reserve eligibility for the anniversary on-chain collectible — for now, this previews the future claim entry point.", meta: "On-Chain Memorial · Coming Soon", category: "special", mode: "future",
    fanTokenReward: 100, rewardLabel: "Limited to 10,000", interactionPrompt: "Stay active in the community to build eligibility for the future anniversary collectible", actionHref: "/community/tasks", actionLabel: "View Launch Progress",
    missionDetail: "Limited Collectible", missionStatus: "Starting Soon", featuredActivity: true, special: true,
  },
];

export const fanTaskCatalogByKey = new Map(fanTaskCatalog.map((task) => [task.key, task]));

export const recentActivities = fanTaskCatalog.filter((task) => task.featuredActivity).map((task) => ({
  id: task.key,
  imageSrc: task.imageSrc,
  avatarSrc: task.imageSrc,
  title: task.title,
  meta: task.meta,
  fanTokenReward: task.rewardLabel ? null : task.fanTokenReward,
  rewardLabel: task.rewardLabel,
  actionHref: task.actionHref,
}));

export const fanMissions = fanTaskCatalog.filter((task) => task.featuredMission).map((task, index) => ({
  id: index + 1,
  avatar: task.imageSrc,
  name: task.title,
  fanTokenReward: task.fanTokenReward,
  detail: task.missionDetail,
  status: task.missionStatus,
  actionHref: task.actionHref,
}));

export const fanJourney = [
  {
    id: 1,
    iconSrc: "/img/process/process5.svg",
    title: "1. Connect Your Own Wallet",
    bgClass: "bg-accent",
    ringColor: "#CDBCFF",
    description: "Connect your own wallet — MetaMask, WalletConnect, and more — through RainbowKit, and complete a gas-free login signature.",
  },
  {
    id: 2,
    iconSrc: "/img/process/process6.svg",
    title: "2. Join Fan Activities",
    bgClass: "bg-green",
    ringColor: "#C4F2E3",
    description: "Complete real fan tasks like check-ins, content interactions, concert check-ins, and community co-creation.",
  },
  {
    id: 3,
    iconSrc: "/img/process/process7.svg",
    title: "3. Earn Fan Tokens",
    bgClass: "bg-blue",
    ringColor: "#CDDFFB",
    description: "FAN is issued once server-side rules verify a task; the Agent only analyzes your profile and explains results — it never modifies balances directly.",
  },
  {
    id: 4,
    iconSrc: "/img/process/process8.svg",
    title: "4. Build Your On-Chain Identity",
    bgClass: "bg-red",
    ringColor: "#FFD0D0",
    description: "Once lifetime FAN reaches the threshold, your unique ERC-721 membership identity refreshes, while task mementos are recorded with ERC-1155.",
  },
];

export const fandomProfiles = [
  {
    id: "loyal-fan",
    name: "Long-Term Companion",
    images: [
      "/img/fanora/activity-concert.jpg",
      "/img/fanora/activity-music.jpg",
      "/img/fanora/activity-community.jpg",
      "/img/fanora/activity-badge.jpg",
    ],
    avatar: "/img/fanora/activity-concert.jpg",
    identity: "Loyal Fan",
    score: "92",
  },
  {
    id: "active-fan",
    name: "Live Energy Carrier",
    images: [
      "/img/fanora/activity-checkin.jpg",
      "/img/fanora/activity-concert.jpg",
      "/img/fanora/activity-badge.jpg",
      "/img/fanora/activity-music.jpg",
    ],
    avatar: "/img/fanora/activity-checkin.jpg",
    identity: "Active Fan",
    score: "88",
  },
  {
    id: "creator-fan",
    name: "Community Co-Creator",
    images: [
      "/img/fanora/activity-music.jpg",
      "/img/fanora/activity-community.jpg",
      "/img/fanora/activity-checkin.jpg",
      "/img/fanora/activity-concert.jpg",
    ],
    avatar: "/img/fanora/activity-music.jpg",
    identity: "Contributor Fan",
    score: "95",
  },
  {
    id: "early-fan",
    name: "Early Companion",
    images: [
      "/img/fanora/activity-community.jpg",
      "/img/fanora/activity-badge.jpg",
      "/img/fanora/activity-concert.jpg",
      "/img/fanora/activity-checkin.jpg",
    ],
    avatar: "/img/fanora/activity-community.jpg",
    identity: "Early Supporter",
    score: "90",
  },
  {
    id: "influence-fan",
    name: "Fan Advocate",
    images: [
      "/img/fanora/activity-badge.jpg",
      "/img/fanora/activity-checkin.jpg",
      "/img/fanora/activity-music.jpg",
      "/img/fanora/activity-community.jpg",
    ],
    avatar: "/img/fanora/activity-badge.jpg",
    identity: "Influencer Fan",
    score: "86",
  },
];

export const technologyPartners = [
  { id: 1, name: "Monad", detail: "Identity Layer" },
  { id: 2, name: "LangGraph", detail: "Agent Workflow" },
  { id: 3, name: "FastAPI", detail: "Backend API" },
  { id: 4, name: "Solidity", detail: "Smart Contract" },
  { id: 5, name: "viem", detail: "Web3 Client" },
];
