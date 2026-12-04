"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const { itemCount, clearLocalCart } = useCart();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    clearLocalCart();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-10 border-b border-black/10 bg-white/90 backdrop-blur dark:border-white/10 dark:bg-black/90">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
        <Link href="/" className="text-base font-semibold tracking-tight">
          redrabkaf
        </Link>
        <Link href="/" className="hover:underline">
          Products
        </Link>
        {user && (
          <>
            <Link href="/orders" className="hover:underline">
              Orders
            </Link>
            <Link href="/profile" className="hover:underline">
              Profile
            </Link>
          </>
        )}
        <Link href="/sessions" className="hover:underline">
          Session monitor
        </Link>

        <div className="ml-auto flex items-center gap-4">
          <Link href="/cart" className="hover:underline">
            Cart{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>

          {loading ? null : user ? (
            <div className="flex items-center gap-3">
              <span className="text-black/60 dark:text-white/60">{user.username}</span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-black/15 px-3 py-1 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="hover:underline">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-black px-3 py-1 text-white dark:bg-white dark:text-black"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
