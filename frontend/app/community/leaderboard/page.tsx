import FanTokenLeaderboard from "@/components/community/FanTokenLeaderboard";
import Footer1 from "@/components/footer/Footer1";
import Header3 from "@/components/headers/Header3";

export const metadata = {
  title: "Fan Token Leaderboard | Fanora",
  description: "View the top 10 public users by Fan Token ranking in the Fanora community.",
};

export default function CommunityLeaderboardPage() {
  return <><Header3 /><FanTokenLeaderboard /><Footer1 /></>;
}
