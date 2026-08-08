import Footer1 from "@/components/footer/Footer1";
import Header3 from "@/components/headers/Header3";
import CreationWall from "@/components/community/CreationWall";

export const metadata = {
  title: "Creator Community | Fanora",
  description: "Browse Fanora fan stories, playlists, and community co-creations.",
};

export default function CommunityCreationsPage() {
  return <><Header3 /><CreationWall /><Footer1 /></>;
}
