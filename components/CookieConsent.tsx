"use client";

import { useEffect, useState } from "react";
import AgentGateRaw from "@/components/reactbits/AgentGate";
const AgentGate = AgentGateRaw as unknown as React.ComponentType<Record<string, unknown>>;

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let consented = true;
    try {
      consented = localStorage.getItem("f1-cookie-consent") !== null;
    } catch {}
    if (!consented) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const finish = (accepted: boolean) => {
    try {
      localStorage.setItem("f1-cookie-consent", accepted ? "accepted" : "declined");
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[120] max-w-[calc(100vw-2rem)]">
      <AgentGate
        title="Allow analytics cookies?"
        description="They help us see which stories and race pages are read most. Ads stay non-personalised either way."
        defaultScope="always"
        showScope
        folderColor="#e10600"
        onDecision={(decision: string) => finish(decision === "allow")}
      />
    </div>
  );
}
