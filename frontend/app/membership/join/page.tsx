import Header3 from "@/components/headers/Header3";
import OfficialMembershipCheckout from "@/components/membership/OfficialMembershipCheckout";

export const metadata = {
  title: "Officially Join the Fans Club | Fanora",
  description: "Complete a one-time on-chain identity verification to unlock your Fanora fan identity.",
};

export default function OfficialMembershipJoinPage() {
  return (
    <>
      <Header3 />
      <OfficialMembershipCheckout />
    </>
  );
}
