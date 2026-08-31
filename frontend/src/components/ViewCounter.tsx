import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

const API_URL = import.meta.env.PUBLIC_API_URL;

interface Props {
  slug: string;
}

export default function ViewCounter({ slug }: Props) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    const viewedKey = `viewed:${slug}`;
    const alreadyViewed = sessionStorage.getItem(viewedKey) === "true";

    const endpoint = alreadyViewed
      ? `${API_URL}/api/articles/${slug}/views`
      : `${API_URL}/api/articles/${slug}/view`;

    fetch(endpoint, { method: alreadyViewed ? "GET" : "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setViews(data.views);
        sessionStorage.setItem(viewedKey, "true");
      })
      .catch(() => {});
  }, [slug]);

  if (views === null) return null;

  return (
    <span className="flex items-center gap-1">
      <Eye size={14} />
      {views.toLocaleString("id-ID")}x dilihat
    </span>
  );
}
