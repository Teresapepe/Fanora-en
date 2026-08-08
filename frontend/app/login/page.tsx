import Header3 from "@/components/headers/Header3";
import LoginExperience from "@/components/auth/LoginExperience";

export const metadata = {
  title: "Log In | Fanora",
  description: "Use Privy, email, Google, or your wallet to quickly get your Fanora fan identity.",
};

export default function LoginPage() {
  return (
    <>
      <Header3 />
      <LoginExperience />
    </>
  );
}
