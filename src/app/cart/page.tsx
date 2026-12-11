import type { Metadata } from "next";
import CartContents from "@/components/cart/CartContents";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="wrap py-10 pb-24">
      <h1 className="text-4xl">Your cart</h1>
      <CartContents page />
    </div>
  );
}
