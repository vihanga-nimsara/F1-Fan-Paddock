"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/Toaster";
import FoldSendRaw from "@/components/reactbits/FoldSend";
const FoldSend = FoldSendRaw as unknown as React.ComponentType<Record<string, unknown>>;

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");

  async function subscribe() {
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      throw new Error("Enter a valid email first.");
    }
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value, source: "website" }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      already?: boolean;
      message?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || "Could not subscribe right now.");
    }
    setEmail("");
    toastManager.add({
      title: data.already ? "You're already subscribed" : "You're subscribed!",
      description:
        data.message ||
        "New paddock stories and race-weekend verdicts are on the way.",
    });
  }

  return (
    <div className="flex w-full flex-col gap-2.5">
      <Input
        id="newsletter-email"
        name="newsletter-email"
        type="email"
        required
        autoComplete="email"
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
