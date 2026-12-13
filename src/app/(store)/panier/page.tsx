import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

export default function CartPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Mon panier</h1>
      <CartView />
    </Container>
  );
}