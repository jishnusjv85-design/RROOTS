import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCheckout } from "@/lib/payments.fns";
import { PRICE_INR } from "@/lib/catalog";

export default function BuyButton({ videoId, price = PRICE_INR }) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleBuy = async () => {
    if (busy) return;
    setError("");

    // In the builder preview the app runs in an iframe: open the checkout tab
    // synchronously inside the click so popup blockers allow it. Top-level
    // (published app) navigates the current page instead.
    const isFramed = window.self !== window.top;
    let checkoutTab = null;
    if (isFramed) {
      checkoutTab = window.open("", "_blank");
      if (!checkoutTab) {
        setError("Allow popups to continue to checkout.");
        return;
      }
      checkoutTab.opener = null;
    }

    setBusy(true);
    try {
      const res = await createCheckout({ data: { videoId } });
      if (res.alreadyPurchased) {
        checkoutTab?.close();
        await queryClient.invalidateQueries({ queryKey: ["purchase-status"] });
        setBusy(false);
        return;
      }
      if (checkoutTab) {
        checkoutTab.location.replace(res.url);
      } else {
        window.location.assign(res.url);
      }
    } catch (err) {
      checkoutTab?.close();
      setBusy(false);
      setError(err?.message || "Could not start checkout. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={handleBuy}
        disabled={busy}
        size="lg"
        className="font-mono text-sm font-semibold"
      >
        {busy ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <ShoppingCart className="mr-2 h-4 w-4" />
        )}
        Buy for ₹{price}
      </Button>
      {error ? <p className="max-w-xs text-xs text-red-300">{error}</p> : null}
    </div>
  );
}