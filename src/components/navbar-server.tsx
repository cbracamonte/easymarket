import { auth } from "@/lib/auth";
import { Navbar } from "./navbar";

export async function NavbarServer() {
  const session = await auth();
  return <Navbar user={session?.user || null} />;
}
