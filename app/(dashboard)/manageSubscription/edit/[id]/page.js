"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import EditSubscriptionForm from "@/components/EditSubscriptionForm";
import useSubscriptionStore from "@/store/subscription";

export default function EditSubscriptionPage({ params }) {
  const router = useRouter();
  const { subscriptions, getSubscriptionById } = useSubscriptionStore();
  const [subscriptionData, setSubscriptionData] = useState(null);

  useEffect(() => {
    const loadSubscription = async () => {
      const numericId = parseInt(params.id, 10);
      let subscription = subscriptions.find((item) => item.id === numericId);

      if (!subscription) {
        const result = await getSubscriptionById(numericId);
        if (result.success) {
          subscription = result.data;
        }
      }

      if (subscription) {
        setSubscriptionData(subscription);
      }
    };

    loadSubscription();
  }, [params.id, subscriptions, getSubscriptionById]);

  const handleBackToList = () => {
    router.push("/manageSubscription");
  };

  if (!subscriptionData) {
    return null;
  }

  return (
    <EditSubscriptionForm
      subscriptionData={subscriptionData}
      onCancel={handleBackToList}
    />
  );
}
