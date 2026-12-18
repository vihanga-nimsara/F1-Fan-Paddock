"use client";

import { Picker } from "@/components/ui/Picker";
import { Frame, FramePanel, FrameDescription, FrameHeader, FrameTitle } from "@/components/reui/frame";

export default function FavouriteDrivers({
  drivers,
}: {
  drivers: { id: string; name: string; role?: string }[];
}) {
  if (!drivers.length) return null;
  return (
    <Frame className="[--frame-radius:var(--radius-xl)]">
      <FramePanel>

      <h3 className="m-0 font-heading text-base font-bold tracking-tight">
        Back your drivers
      </h3>
      <p className="mb-4 mt-1 text-[13px] leading-relaxed text-muted-foreground">
        Pick who you are backing this season.
      </p>
      <Picker people={drivers} storageKey="favourite-drivers" label="Back your drivers" emptyLabel="No drivers picked" />
          </FramePanel>
    </Frame>
  );
}
