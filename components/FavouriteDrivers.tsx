"use client";

import { Picker } from "@/components/ui/Picker";

export default function FavouriteDrivers({
  drivers,
}: {
  drivers: { id: string; name: string; role?: string }[];
}) {
  if (!drivers.length) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h3 className="m-0 font-heading text-base font-bold tracking-tight">
        Back your drivers
      </h3>
      <p className="mb-4 mt-1 text-[13px] leading-relaxed text-muted-foreground">
        Pick who you are backing this season.
      </p>
      <Picker people={drivers} storageKey="favourite-drivers" label="Back your drivers" emptyLabel="No drivers picked" />
    </section>
  );
}
