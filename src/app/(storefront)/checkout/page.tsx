import { requireUser } from "@/lib/dal";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export const metadata = { title: "ชำระเงิน" };

export default async function CheckoutPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">ชำระเงิน</h1>
      <CheckoutForm
        defaultName={user.name ?? ""}
        defaultEmail={user.email ?? ""}
      />
    </div>
  );
}
