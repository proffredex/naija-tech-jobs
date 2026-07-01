import { Suspense } from "react";
import PostJobForm from "@/components/PostJobForm";

export const metadata = { title: "Post a job" };

// useSearchParams needs a Suspense boundary in the App Router.
export default function PostPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-5 py-10">Loading…</div>}>
      <PostJobForm />
    </Suspense>
  );
}
