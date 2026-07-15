import { redirect } from "next/navigation";

/** Catalog lives on `/`; keep `/problems` as a friendly entry. */
export default function ProblemsIndexRedirect() {
  redirect("/");
}
