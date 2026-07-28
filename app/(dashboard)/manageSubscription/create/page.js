"use client";

import { useRouter } from "next/navigation";
import CreateSubscriptionForm from "@/components/CreateSubscriptionForm";

export default function CreateSubscriptionPage() {
  const router = useRouter();

  return (
    <CreateSubscriptionForm
      onCancel={() => router.push("/manageSubscription")}
    />
  );
}
