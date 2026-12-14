import { redirect } from "next/navigation";

// There is no landing page: the root goes straight to the login screen.
export default function HomePage() {
  redirect("/login");
}
