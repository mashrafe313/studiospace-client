"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import PrivateRoute from "@/components/PrivateRoute";
import StudioForm from "@/components/StudioForm";
import { PageSpinner } from "@/components/Skeletons";
import { api, fetchStudio } from "@/lib/api";

function EditStudio({ id }) {
  const router = useRouter();
  const [studio, setStudio] = useState(undefined);

  useEffect(() => {
    fetchStudio(id).then(setStudio);
  }, [id]);

  if (studio === undefined) return <PageSpinner label="Loading your listing…" />;
  if (!studio) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Listing not found</h1>
        <p className="opacity-70 mt-3">It may have already been deleted.</p>
      </div>
    );
  }

  const handleSubmit = async (data) => {
    try {
      const res = await api.put(`/api/studios/${id}`, data);
      toast.success(res.message || "Studio updated successfully");
      router.push("/my-listings");
    } catch (err) {
      toast.error(err.message || "Could not update this studio");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-bold">Update Studio</h1>
      <p className="opacity-70 mt-2 mb-8">Editing “{studio.title}”.</p>
      <div className="card bg-base-100 border border-base-300 shadow-lg p-6 md:p-8">
        <StudioForm initial={studio} submitLabel="Save Changes" onSubmit={handleSubmit} />
      </div>
    </div>
  );
}

export default function EditStudioPage({ params }) {
  const { id } = use(params);
  return (
    <PrivateRoute>
      <EditStudio id={id} />
    </PrivateRoute>
  );
}
