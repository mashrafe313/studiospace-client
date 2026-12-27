"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import PrivateRoute from "@/components/PrivateRoute";
import StudioForm from "@/components/StudioForm";
import { api } from "@/lib/api";

export default function AddStudioPage() {
  const router = useRouter();

  const handleSubmit = async (data) => {
    try {
      const res = await api.post("/api/studios", data);
      toast.success(res.message || "Studio listed successfully");
      router.push("/my-listings");
    } catch (err) {
      toast.error(err.message || "Could not list your studio");
    }
  };

  return (
    <PrivateRoute>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold">Add New Studio</h1>
        <p className="opacity-70 mt-2 mb-8">
          Tell creators about your space. It goes live on Explore Studios as soon as you submit.
        </p>
        <div className="card bg-base-100 border border-base-300 shadow-lg p-6 md:p-8">
          <StudioForm submitLabel="List My Studio" onSubmit={handleSubmit} />
        </div>
      </div>
    </PrivateRoute>
  );
}
