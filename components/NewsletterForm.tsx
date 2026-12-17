"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/Toaster";
import FoldSendRaw from "@/components/reactbits/FoldSend";
const FoldSend = FoldSendRaw as unknown as React.ComponentType<Record<string, unknown>>;

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");

  async function subscribe() {
    if (!email.trim() || !email.includes("@")) {
      throw new Error("Enter a valid email first.");
    }
    await new Promise((resolve) => setTimeout(resolve, 650));
    setEmail("");
    toastManager.add({
      title: "You're subscribed!",
      description: "New paddock stories and race-weekend verdicts are on the way.",
    });
  }

  return (
    <div className="flex w-full flex-col gap-2.5">
      <Input
        type="email"
        required
        placeholder="you@example.com"
        aria-label="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={compact ? "h-10 rounded-xl" : "h-11 rounded-xl"}
      />
      <FoldSend
        onSend={subscribe}
        label="Subscribe"
        pendingLabel="Subscribing"
        successLabel="Subscribed"
        retryLabel="Try again"
        background="#e10600"
        color="#ffffff"
        successColor="#8cd8b6"
        errorColor="#ffb4ab"
        width={compact ? 156 : 172}
        height={compact ? 42 : 46}
        radius={14}
      />
    </div>
  );
}
