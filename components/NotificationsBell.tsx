"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Newspaper } from "lucide-react";
import IllosNotificationsPopover, {
  type InboxNotification,
} from "@/components/IllosNotificationsPopover";

type ApiNotification = {
  id: string;
  kind: "blog" | "news";
  title: string;
  detail: string;
  href: string;
  external?: boolean;
  date: string;
};

const READ_KEY = "f1-notifications-read";
const REFRESH_MS = 5 * 60_000;

function loadReadIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? (arr as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(set: Set<string>) {
  try {
    window.localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set).slice(-200)));
  } catch {
    /* storage unavailable */
  }
}

function ago(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 60_000) return "now";
  const mins = Math.floor(ms / 60_000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

export default function NotificationsBell() {
  const router = useRouter();
  const [apiItems, setApiItems] = useState<ApiNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/notifications", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: ApiNotification[] };
        if (alive && Array.isArray(data.items)) setApiItems(data.items);
      } catch {
        /* keep previous snapshot */
      } finally {
        if (alive) setReady(true);
      }
    };
    setReadIds(loadReadIds());
    load();
    const id = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  const items = useMemo<InboxNotification[]>(
    () =>
      apiItems.map((n) => ({
        id: n.id,
        title: n.title,
        detail: n.kind === "blog" ? "New paddock story" : "F1 news",
        time: ago(n.date),
        icon:
          n.kind === "blog" ? (
            <BookOpen className="size-4" aria-hidden="true" />
          ) : (
            <Newspaper className="size-4" aria-hidden="true" />
          ),
        unread: !readIds.has(n.id),
      })),
    [apiItems, readIds],
  );

  const remember = (id: string) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      saveReadIds(next);
      return next;
    });
  };

  const handleOpen = (item: InboxNotification) => {
    remember(item.id);
    const target = apiItems.find((n) => n.id === item.id);
    if (!target) return;
    if (target.external) {
      window.open(target.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(target.href);
    }
  };

  const handleMarkAllRead = () => {
    setReadIds((prev) => {
      const next = new Set(prev);
      apiItems.forEach((n) => next.add(n.id));
      saveReadIds(next);
      return next;
    });
  };

  const key = ready ? `ready-${apiItems.map((i) => i.id).join("|")}` : "loading";

  return (
    <IllosNotificationsPopover
      key={key}
      defaultItems={items}
      accent="var(--f1red)"
      onOpenItem={handleOpen}
      onMarkAllRead={handleMarkAllRead}
      emptyHint="New stories and F1 headlines show up here."
    />
  );
}
