import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/helpers";
import Navbar from "@/components/Navbar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <Navbar user={user} />
      {children}
    </>
  );
}
