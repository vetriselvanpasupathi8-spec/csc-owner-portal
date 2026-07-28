"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import EditOrganizationForm from "@/components/EditOrganizationForm";
import OrganizationDetails from "@/components/OrganizationDetails";
import useOrganizationStore from "@/store/organization";

export default function EditOrganizationPage({ params }) {
  const router = useRouter();
  const { organizations, getOrganizationById, fetchOrganizations } = useOrganizationStore();
  const [organizationData, setOrganizationData] = useState(null);
  const [isEditing, setIsEditing] = useState(true);

  useEffect(() => {
    const loadOrganization = async () => {
      const numericId = parseInt(params.id);
      let org = organizations.find((o) => o.id === numericId);
      if (!org) {
        const result = await getOrganizationById(numericId);
        if (result.success) org = result.data;
      }
      if (org) setOrganizationData(org);
    };
    loadOrganization();
  }, [params.id, organizations, getOrganizationById]);

  const handleBackToList = () => {
    router.push("/manageOrganization");
  };

  if (!organizationData) {
    return null;
  }

  if (!isEditing) {
    return (
      <OrganizationDetails
        organizationData={organizationData}
        onBack={handleBackToList}
        onEdit={() => setIsEditing(true)}
        onOpenConfiguration={() => router.push(`/manageOrganization/edit/${params.id}/configuration`)}
      />
    );
  }

  return (
    <EditOrganizationForm
      organizationData={organizationData}
      onCancel={() => setIsEditing(false)}
      onSave={async (updatedOrganization) => {
        const numericId = parseInt(params.id, 10);
        if (numericId && getOrganizationById) {
          const result = await getOrganizationById(numericId);
          if (result.success) {
            setOrganizationData(result.data);
          } else if (updatedOrganization) {
            setOrganizationData(updatedOrganization);
          }
        } else if (updatedOrganization) {
          setOrganizationData(updatedOrganization);
        }
        await fetchOrganizations();
        setIsEditing(false);
      }}
    />
  );
}

