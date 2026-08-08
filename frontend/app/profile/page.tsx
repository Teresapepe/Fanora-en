import { redirect } from "next/navigation";

export const metadata = {
  title: "My Identity | Fanora",
  description: "Manage your Fanora user profile, wallet identity, and community relationships.",
};

export default function ProfilePage() {
  redirect("/collection?tab=profile");
}
