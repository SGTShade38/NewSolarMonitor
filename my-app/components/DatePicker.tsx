"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function DatePicker({ date }: { date: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label>
      Date Search{" "}
      <input
        type="date"
        value={date}
        onChange={(e) => {
          if (!e.target.value) return;
          const next = new URLSearchParams(searchParams.toString());
          next.set("date", e.target.value);
          router.push(`/?${next.toString()}`);
        }}
      />
    </label>
  );
}
