import CollectionDashboard from "@/components/collection/CollectionDashboard";
import Header3 from "@/components/headers/Header3";

export const metadata = {
  title: "My Collection | Fanora",
  description: "View your Fanora membership status, commemorative cards, and limited-edition badges.",
};

export default function CollectionPage() {
  return <><Header3 /><CollectionDashboard /></>;
}
