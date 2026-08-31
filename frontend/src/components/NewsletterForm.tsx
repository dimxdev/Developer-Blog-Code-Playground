import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API_URL = import.meta.env.PUBLIC_API_URL;

type Status = "idle" | "submitting" | "success" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");

    try {
      const res = await fetch(`${API_URL}/api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Failed to subscribe");
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm font-medium text-accent-text"
      >
        Makasih udah subscribe! Artikel baru bakal masuk ke email kamu.
      </motion.p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        placeholder="email@kamu.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="flex-1 rounded-md border border-border bg-bg px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent-text"
      />
      <button
        type="submit"
        disabled={status === "submitting"}
        className="neu bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-60"
      >
        {status === "submitting" ? "Mengirim..." : "Subscribe"}
      </button>
      <AnimatePresence>
        {status === "error" && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-sm text-red-500"
          >
            Gagal subscribe. Coba lagi.
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
