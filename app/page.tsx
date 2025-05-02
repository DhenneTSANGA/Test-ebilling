"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCartStore } from "@/lib/store";
import Link from "next/link";

// Définition du type de produit
type Product = {
  id: number;
  name: string;
  price: number;
};

const products: Product[] = [
  { id: 1, name: "T-shirt Logo", price: 5000 },
  { id: 2, name: "Casquette Noire", price: 3500 },
  { id: 3, name: "Mug Personnalisé", price: 4500 },
];

export default function Home() {

  const { cart, addToCart, removeFromCart, clearCart } = useCartStore();

  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Bienvenue sur notre mini e-commerce !</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="rounded-2xl shadow-md">
            <CardContent className="p-4 flex flex-col items-center">
              <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
              <p className="text-gray-600 mb-4">{product.price.toLocaleString()} FCFA</p>
              <Button onClick={() => addToCart(product)}>Ajouter au panier</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">🛒 Panier</h2>
        {cart.length === 0 ? (
          <p className="text-gray-500">Votre panier est vide.</p>
        ) : (
          <ul className="space-y-2">
            {cart.map((item: Product) => (
              <li
                key={item.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <span className="font-medium">{item.name}</span> –{" "}
                  <span>{item.price.toLocaleString()} FCFA</span>
                </div>
                <Button variant="destructive" onClick={() => removeFromCart(item.id)}>
                  Retirer
                </Button>
              </li>
            ))}
          </ul>
        )}

        {cart.length > 0 && (
          <div className="mt-4 flex gap-4">
            <Button variant="outline" onClick={clearCart}>
              Vider le panier
            </Button>
            <Link href="/checkout">
              <Button>Passer à la caisse</Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
