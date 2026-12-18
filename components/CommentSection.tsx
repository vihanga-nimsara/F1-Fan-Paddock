"use client";

import { useState } from "react";
import { timeAgo } from "@/lib/blog";
import GhostCompleteRaw from "@/components/reactbits/GhostComplete";
const GhostComplete = GhostCompleteRaw as unknown as React.ComponentType<Record<string, unknown>>;

type Comment = {
  id: string;
  author: string;
  date: string;
  text: string;
};

export default function CommentSection({
  postId,
  initialComments,
}: {
  postId: string;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "posting" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("Something went wrong — try again.");

  async function postComment() {
    if (!author.trim() || !text.trim() || status === "posting") return;
    setStatus("posting");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, author, text }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error ?? "Something went wrong — try again.");
      const { comment } = json;
      setComments((prev) => [comment, ...prev]);
      setText("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong — try again.",
      );
      setStatus("error");
      return;
    }
    setStatus("idle");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await postComment();
  }

  return (
    <section className="flex flex-col gap-4 pt-6">
      <h2 className="m-0 font-heading-big text-[20px] font-semibold text-foreground">
        Comments ({comments.length})
      </h2>

      {comments.length ? (
        <div className="flex flex-col gap-4">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted/40 font-heading-big text-xs font-semibold text-foreground">
                {c.author.charAt(0)}
              </span>
              <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card px-4 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-heading-big text-[13px] font-semibold text-foreground">
                    {c.author}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {timeAgo(c.date)} ago
                  </span>
                </div>
                <p className="m-0 text-[14px] leading-[1.6] text-muted-foreground">
                  {c.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="m-0 text-sm text-muted-foreground">
          No comments yet — be the first to join the paddock chat.
        </p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-5">
        <h3 className="m-0 font-heading-big text-sm font-semibold text-foreground">
          Leave a comment
        </h3>
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          maxLength={40}
          required
          className="rounded-full border border-border bg-muted/40 px-4 py-2.5 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-f1red focus:outline-none"
        />
        <GhostComplete
          value={text}
          onChange={setText}
          placeholder="Add to the paddock chat…"
          ariaLabel="Comment"
          background="transparent"
          editorColor="var(--background)"
          accent="#e10600"
          width={560}
          radius={16}
          suggestions={[
            "What a race! That final stint was unreal.",
            "Great breakdown, really helpful for a new fan.",
            "Thanks for the recap — hoping for a closer fight next weekend.",
            "Brilliant drive. Can't wait for the next round.",
          ]}
          onSend={async () => {
            if (!text.trim()) throw new Error("Write a comment first.");
            if (!author.trim()) throw new Error("Add your name above first.");
            await postComment();
          }}
        />

        {status === "error" && (
          <p className="m-0 text-xs text-f1red">{errorMsg}</p>
        )}
        <button
          type="submit"
          disabled={status === "posting"}
          className="w-fit rounded-full bg-f1red px-5 py-2.5 font-heading-big text-[13px] font-semibold tracking-[0.02em] text-white transition-colors duration-200 hover:bg-f1red-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "posting" ? "Posting…" : "Post comment"}
        </button>
      </form>
    </section>
  );
}