import { useEffect, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API_URL = import.meta.env.PUBLIC_API_URL;

interface Comment {
  id: number;
  name: string;
  content: string;
  createdAt: string;
}

interface Props {
  slug: string;
}

type Status = "loading" | "ready" | "error";

export default function CommentSection({ slug }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function loadComments() {
    setStatus("loading");
    fetch(`${API_URL}/api/articles/${slug}/comments?limit=50`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch comments");
        return res.json();
      })
      .then((data) => {
        setComments(data.items);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }

  useEffect(loadComments, [slug]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !content.trim()) {
      setFormError("Nama dan komentar wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/articles/${slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, content }),
      });
      if (!res.ok) throw new Error("Failed to submit comment");
      const comment = await res.json();
      setComments((prev) => [comment, ...prev]);
      setName("");
      setContent("");
    } catch {
      setFormError("Gagal mengirim komentar. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="comment-name" className="text-sm font-medium">
            Nama
          </label>
          <input
            id="comment-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-border bg-bg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent-text"
            maxLength={100}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="comment-content" className="text-sm font-medium">
            Komentar
          </label>
          <textarea
            id="comment-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            maxLength={2000}
            className="rounded-md border border-border bg-bg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent-text"
          />
        </div>
        {formError && <p className="text-sm text-red-500">{formError}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="neu self-start bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-60"
        >
          {submitting ? "Mengirim..." : "Kirim komentar"}
        </button>
      </form>

      {status === "loading" && <p className="text-sm text-fg-muted">Memuat komentar...</p>}
      {status === "error" && (
        <p className="text-sm text-fg-muted">Gagal memuat komentar.</p>
      )}
      {status === "ready" && comments.length === 0 && (
        <p className="text-sm text-fg-muted">Belum ada komentar. Jadi yang pertama!</p>
      )}
      {status === "ready" && comments.length > 0 && (
        <ul className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {comments.map((comment) => (
              <motion.li
                key={comment.id}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="border-b border-border pb-4"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-medium">{comment.name}</span>
                  <time className="text-xs text-fg-muted">
                    {new Date(comment.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <p className="mt-1 text-sm text-fg-muted">{comment.content}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
