import { cookies } from "next/headers";
import { Landing } from "@/features/shell/Landing";

export default async function HomePage() {
  const jar = await cookies();
  return <Landing hasSession={jar.has("__Host-neth_session") || jar.has("neth_session")}/>;
}
