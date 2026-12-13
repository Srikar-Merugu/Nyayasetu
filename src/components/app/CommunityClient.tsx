"use client";

import { useState } from "react";
import { Flag, MessageSquare, Send } from "lucide-react";

interface PostItem {
  id: string;
  title: string;
  content: string;
  category: string;
  authorName: string;
  createdAt: string;
  replies: { id: string; content: string; authorName: string }[];
}

export function CommunityClient({ initialPosts }: { initialPosts: PostItem[] }) {
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("SUBJECT_DISCUSSION");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set());

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, category }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => [
        {
          id: data.post.id,
          title: data.post.title,
          content: data.post.content,
          category: data.post.category,
          authorName: "You",
          createdAt: "Just now",
          replies: [],
        },
        ...prev,
      ]);
      setTitle("");
      setContent("");
    }
  }

  async function sendReply(postId: string) {
    const text = (replyText[postId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REPLY", postId, content: text }),
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, replies: [...p.replies, { id: `${Date.now()}`, content: text, authorName: "You" }] }
            : p
        )
      );
      setReplyText((prev) => ({ ...prev, [postId]: "" }));
    }
  }

  async function reportPost(postId: string) {
    await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REPORT", postId }),
    });
    setReportedIds((prev) => new Set([...prev, postId]));
  }

  return (
    <div className="space-y-6">
      <div className="border border-[#D8D2C5] bg-[#F3F0E8] px-4 py-3 text-xs text-[#374151]">
        <strong className="text-[#0B192C]">Community Guidelines:</strong>{" "}
        Respectful academic discussions only. Unauthorised distribution of
        copyrighted textbooks or paid academic materials is strictly prohibited.
      </div>

      <form onSubmit={createPost} className="space-y-3 border border-[#D8D2C5] bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Discussion title..."
            className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm"
          >
            <option value="SUBJECT_DISCUSSION">Subject Discussion</option>
            <option value="ASK_SENIORS">Ask Seniors</option>
            <option value="MOOT_TEAM">Moot Court Team</option>
            <option value="STUDY_GROUP">Study Group</option>
          </select>
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ask a legal question, share original study tips, or look for moot teammates..."
          className="w-full border border-[#D8D2C5] bg-[#FAF9F6] p-3 text-sm"
        />
        <button
          type="submit"
          className="bg-[#0B192C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132844]"
        >
          Post to Community
        </button>
      </form>

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="border border-[#E2DFD7] bg-white p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                  {post.category.replace("_", " ")} &bull; {post.authorName}
                </span>
                <h3 className="mt-1 font-serif text-lg font-bold text-[#0B192C]">
                  {post.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => reportPost(post.id)}
                className="inline-flex items-center gap-1 text-[11px] text-[#6B7280] hover:text-red-700"
              >
                <Flag className="h-3 w-3" />
                {reportedIds.has(post.id) ? "Reported" : "Report"}
              </button>
            </div>
            <p className="mt-2 text-sm text-[#374151]">{post.content}</p>

            <div className="mt-4 space-y-2 border-t border-[#E2DFD7] pt-3">
              {post.replies.map((r) => (
                <div key={r.id} className="bg-[#FAF9F6] px-3 py-2 text-xs">
                  <strong className="text-[#0B192C]">{r.authorName}:</strong> {r.content}
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyText[post.id] || ""}
                  onChange={(e) =>
                    setReplyText((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Write a helpful reply..."
                  className="flex-1 border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => sendReply(post.id)}
                  className="inline-flex items-center gap-1 bg-[#0B192C] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Send className="h-3 w-3" /> <MessageSquare className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
