"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import ErrorBanner from "@/components/ErrorBanner";

export default function HomePage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);
  const { user } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    api
      .get<{ products: Product[] }>("/api/products")
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err instanceof ApiError ? err.message : "failed to load products"));
  }, []);

  async function handleAdd(productId: number) {
    setError(null);
    try {
      await addItem(productId, 1);
      setAddedId(productId);
      setTimeout(() => setAddedId((id) => (id === productId ? null : id)), 1500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "failed to add to cart");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Catalog served by the <code>product</code> service via the api-gateway.
        </p>
      </div>

      <ErrorBanner message={error} />

      {products === null && !error && <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-3 rounded-lg border border-black/10 p-4 dark:border-white/15"
          >
            <div>
              <Link href={`/products/${p.id}`} className="font-medium hover:underline">
                {p.name}
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-black/60 dark:text-white/60">{p.description}</p>
              <p className="mt-2 text-sm">
                {formatPrice(p.price_cents)} · {p.stock} in stock
              </p>
            </div>
            {user ? (
              <button
                onClick={() => handleAdd(p.id)}
                disabled={p.stock < 1}
                className="rounded-md bg-black px-3 py-1.5 text-sm text-white disabled:opacity-40 dark:bg-white dark:text-black"
              >
                {addedId === p.id ? "Added ✓" : p.stock < 1 ? "Out of stock" : "Add to cart"}
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-md border border-black/15 px-3 py-1.5 text-center text-sm dark:border-white/20"
              >
                Log in to buy
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
