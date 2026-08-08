import Footer1 from "@/components/footer/Footer1";
import Header3 from "@/components/headers/Header3";
import TaskGallery from "@/components/community/TaskGallery";

export const metadata = {
  title: "Fan Task Center | Fanora",
  description: "Browse, claim, and complete Fanora on-chain community fan tasks.",
};

export default function CommunityTasksPage() {
  return <><Header3 /><TaskGallery /><Footer1 /></>;
}
