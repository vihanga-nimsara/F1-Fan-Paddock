"use client";

import { useRouter } from "next/navigation";
import { Seek } from "@/components/ui/Seek";

export default function StorySearch({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  return (
    <Seek
      label="Search stories"
      placeholder="Search stories"
      initialValue={initial}
      onSubmit={(value) => {
        const q = value.trim();
        router.push(q ? `/stories?q=${encodeURIComponent(q)}` : "/stories");
      }}
    />
  );
}
