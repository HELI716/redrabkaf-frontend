"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { api, ApiError } from "@/lib/api";
import { Product, Order } from "@/lib/types";
import { formatPrice, formatTtl } from "@/lib/format";
import RequireAuth from "@/components/RequireAuth";
import ErrorBanner from "@/components/ErrorBanner";

function CartContent() {
  const { cart, refreshCart, removeItem } = useCart();
  const router = useRouter();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [error, setError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (!cart) return;
    const ids = Object.keys(cart.items);
    Promise.all(
      ids
        .filter((id) => !products[id])
        .map((id) => api.get<Product>(`/api/products/${id}`).then((p) => [id, p] as const)),
    )
      .then((pairs) => {
        if (pairs.length) setProducts((prev) => ({ ...prev, ...Object.fromEntries(pairs) }));
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "failed to load product details"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  async function handleRemove(productId: number) {
    setError(null);
    try {
      await removeItem(productId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "failed to remove item");
    }
  }

  async function handleCheckout() {
    setError(null);
    setCheckingOut(true);
    try {
      const order = await api.post<{ order: Order }>("/api/checkout");
      await refreshCart();
      router.push(`/orders?placed=${order.order.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "checkout failed");
    } finally {
      setCheckingOut(false);
    }
  }

  const entries = cart ? Object.entries(cart.items) : [];
  const total = entries.reduce((sum, [id, qty]) => sum + (products[id]?.price_cents ?? 0) * qty, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Stored as a Redis hash (<code>cart:&lt;userid&gt;</code>), TTL{" "}
          {cart ? formatTtl(cart.ttlRemaining) : "…"}.
        </p>
      </div>

      <ErrorBanner message={error} />

      {entries.length === 0 ? (
        <p className="text-sm text-black/60 dark:text-white/60">
          Cart is empty.{" "}
          <Link href="/" className="underline">
            Browse products
          </Link>
          .
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map(([id, qty]) => {
            const product = products[id];
            return (
              <div
                key={id}
                className="flex items-center justify-between gap-4 rounded-lg border border-black/10 p-4 dark:border-white/15"
              >
                <div>
                  <Link href={`/products/${id}`} className="font-medium hover:underline">
                    {product?.name ?? `Product #${id}`}
                  </Link>
                  <p className="text-sm text-black/60 dark:text-white/60">
                    qty {qty}
                    {product ? ` · ${formatPrice(product.price_cents)} each` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {product && <span className="font-medium">{formatPrice(product.price_cents * qty)}</span>}
                  <button
                    onClick={() => handleRemove(Number(id))}
                    className="text-sm text-red-600 hover:underline dark:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between border-t border-black/10 pt-4 dark:border-white/15">
            <span className="text-lg font-semibold">Total: {formatPrice(total)}</span>
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="rounded-md bg-black px-5 py-2 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-black"
            >
              {checkingOut ? "Placing order…" : "Checkout"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <RequireAuth>
      <CartContent />
    </RequireAuth>
  );
}
