import Footer1 from "@/components/footer/Footer1";
import Header3 from "@/components/headers/Header3";
import CommunityHub from "@/components/community/CommunityHub";

export const metadata = {
  title: "Fanora On-Chain Community | Check-ins, Tasks & Creation",
  description: "Enter the Fanora on-chain community to complete daily check-ins, fan tasks, and participate in content co-creation.",
};

export default function CommunityPage() {
  return (
    <>
      <Header3 />
      <CommunityHub />
      <Footer1 />
    </>
  );
}
