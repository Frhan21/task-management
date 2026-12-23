import { signOut } from "next-auth/react";
import { settleRequests } from "@/lib/api/in-flight";

let ending: Promise<unknown> | null = null;

// Cookie harus dihapus lewat sign-out: redirect biasa ke /login dipantulkan proxy ke
// /dashboard selama cookie masih terlihat valid. Beberapa 401 paralel cukup sekali.
export function endSession() {
  ending ??= settleRequests()
    .then(() => signOut({ callbackUrl: "/login" }))
    .catch(() => {
      ending = null;
    });
  return ending;
}
