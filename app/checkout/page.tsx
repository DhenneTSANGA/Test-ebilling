"use client";

import { useCartStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { createInvoiceOnServer, getGatewayUrl } from "@/actions";
import { Loader2 } from "lucide-react";

export default function CheckoutPage() {

  const { cart, clearCart } = useCartStore();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const itemCount = cart.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
  
    const invoiceData = {
      payer_msisdn: phone,
      amount: total,
      short_description: "Paiement service X",
      payer_email: email,
      description: "Paiement pour le service premium de mars 2025",
      external_reference: "TXN-INV-0001",
    };
  
    try {
      const invoice = await createInvoiceOnServer(invoiceData);
  
      const { url } = await getGatewayUrl(invoice.e_bill.bill_id);
      window.location.href = url;
      
    } catch (err) {
      console.error("Erreur lors du paiement :", err);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <main className="p-6 max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-6">Paiement</h1>

      {itemCount === 0 ? (
        <p className="text-gray-600">Aucun produit dans le panier.</p>
      ) : (
        <>
          <div className="mb-6 space-y-2">
            <p className="text-lg">🧺 Produits sélectionnés : <strong>{itemCount}</strong></p>
            <p className="text-lg">💰 Total à payer : <strong>{total.toLocaleString()} FCFA</strong></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="exemple@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Numéro Airtel Money</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="070000000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Chargement...
                </span>
              ) : (
                "Payer maintenant"
              )}
            </Button>
          </form>
        </>
      )}
    </main>
  );
}
