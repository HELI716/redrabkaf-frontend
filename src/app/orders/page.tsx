"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { Order } from "@/lib/types";
import { formatPrice, formatDate } from "@/lib/format";
import RequireAuth from "@/components/RequireAuth";
import ErrorBanner from "@/components/ErrorBanner";

function OrdersContent() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const placedId = searchParams.get("placed");

  useEffect(() => {
    api
      .get<{ orders: Order[] }>("/api/orders")
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err instanceof ApiError ? err.message : "failed to load orders"));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Order history</h1>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Durable record from the <code>history</code> service (Postgres).
        </p>
      </div>

      {placedId && (
        <div className="rounded-md border border-green-300 bg-green-50 px-4 py-2 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
          Order #{placedId} placed successfully.
        </div>
      )}

      <ErrorBanner message={error} />

      {orders === null && !error && <p className="text-sm text-black/60 dark:text-white/60">Loading…</p>}
      {orders?.length === 0 && <p className="text-sm text-black/60 dark:text-white/60">No orders yet.</p>}

      <div className="flex flex-col gap-4">
        {orders?.map((order) => (
          <div key={order.id} className="rounded-lg border border-black/10 p-4 dark:border-white/15">
            <div className="flex items-center justify-between">
              <span className="font-medium">Order #{order.id}</span>
              <span className="text-sm text-black/60 dark:text-white/60">{formatDate(order.created_at)}</span>
            </div>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-black/70 dark:text-white/70">
              {order.items.map((item) => (
                <li key={item.product_id} className="flex justify-between">
                  <span>
                    {item.qty} × {item.product_name}
                  </span>
                  <span>{formatPrice(item.price_cents * item.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex justify-between border-t border-black/10 pt-2 text-sm font-semibold dark:border-white/15">
              <span>Total</span>
              <span>{formatPrice(order.total_cents)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<p className="text-sm text-black/60 dark:text-white/60">Loading…</p>}>
        <OrdersContent />
      </Suspense>
    </RequireAuth>
  );
}
