import { StudioGridSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="skeleton h-9 w-72 mb-3" />
      <div className="skeleton h-5 w-96 max-w-full mb-10" />
      <StudioGridSkeleton />
    </div>
  );
}
