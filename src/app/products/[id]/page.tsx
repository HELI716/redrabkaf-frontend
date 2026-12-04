"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import ErrorBanner from "@/components/ErrorBanner";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api
      .get<Product>(`/api/products/${params.id}`)
      .then(setProduct)
      .catch((err) => setError(err instanceof ApiError ? err.message : "failed to load product"));
  }, [params.id]);

  async function handleAdd() {
    setError(null);
    setAdded(false);
    try {
      await addItem(Number(params.id), qty);
      setAdded(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "failed to add to cart");
    }
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <ErrorBanner message={error} />
        <button onClick={() => router.push("/")} className="text-sm underline">
          Back to products
        </button>
      </div>
    );
  }

  if (!product) return <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>;

  return (
    <div className="flex max-w-xl flex-col gap-4">
      <button onClick={() => router.push("/")} className="w-fit text-sm text-black/60 hover:underline dark:text-white/60">
        ← Back to products
      </button>
      <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
      <p className="text-black/70 dark:text-white/70">{product.description}</p>
      <p className="text-lg font-medium">{formatPrice(product.price_cents)}</p>
      <p className="text-sm text-black/60 dark:text-white/60">{product.stock} in stock</p>

      {user ? (
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={Math.max(product.stock, 1)}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
            className="w-20 rounded-md border border-black/15 px-2 py-1.5 dark:border-white/20 dark:bg-transparent"
          />
          <button
            onClick={handleAdd}
            disabled={product.stock < 1}
            className="rounded-md bg-black px-4 py-1.5 text-sm text-white disabled:opacity-40 dark:bg-white dark:text-black"
          >
            {added ? "Added ✓" : "Add to cart"}
          </button>
        </div>
      ) : (
        <a href="/login" className="w-fit rounded-md border border-black/15 px-4 py-1.5 text-sm dark:border-white/20">
          Log in to buy
        </a>
      )}
    </div>
  );
}
