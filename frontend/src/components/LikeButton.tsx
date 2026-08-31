import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { getFingerprint } from "../lib/fingerprint";

const API_URL = import.meta.env.PUBLIC_API_URL;

interface Props {
  slug: string;
}

type Status = "loading" | "ready" | "error";

export default function LikeButton({ slug }: Props) {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [status, setStatus] = useState<Status>("loading");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const likedKey = `liked:${slug}`;
    setLiked(localStorage.getItem(likedKey) === "true");

    fetch(`${API_URL}/api/articles/${slug}/likes`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch likes");
        return res.json();
      })
      .then((data) => {
        setCount(data.count);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [slug]);

  async function handleClick() {
    if (submitting || liked) return;
    setSubmitting(true);

    const previousCount = count;
    setCount((c) => c + 1);
    setLiked(true);

    try {
      const res = await fetch(`${API_URL}/api/articles/${slug}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerprint: getFingerprint() }),
      });
      if (!res.ok) throw new Error("Failed to like");
      const data = await res.json();
      setCount(data.count);
      localStorage.setItem(`liked:${slug}`, "true");
    } catch {
      setCount(previousCount);
      setLiked(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "error") {
    return <p className="text-sm text-fg-muted">Gagal memuat jumlah like.</p>;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={liked || status === "loading"}
      aria-pressed={liked}
      className="neu flex items-center gap-2 bg-bg px-4 py-2 font-medium disabled:cursor-default"
    >
      <motion.span
        key={liked ? "liked" : "unliked"}
        initial={liked ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 12 }}
      >
        <Heart
          size={18}
          className={liked ? "fill-accent-text text-accent-text" : "text-fg"}
        />
      </motion.span>
      <span className="relative inline-grid overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={status === "loading" ? "loading" : count}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="col-start-1 row-start-1"
          >
            {status === "loading" ? "..." : count}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
