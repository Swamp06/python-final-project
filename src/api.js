import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const LOT = `id title description price step minBid endsAt ended category
  sellerId sellerName leaderId leaderName bids { id amount userName createdAt }`;

export async function gql(query, variables) {
  let body;
  try {
    const res = await fetch(`${API}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });
    body = await res.json();
  } catch {
    throw new Error("Сервер недоступен. Проверьте, что backend запущен.");
  }
  if (body.errors) throw new Error(body.errors[0].message);
  return body.data;
}

export function useLive(loader, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const load = () =>
      loader()
        .then((result) => alive && (setData(result), setError("")))
        .catch((e) => alive && setError(e.message));
    const source = new EventSource(`${API}/sse`);
    source.onmessage = load;
    load();
    return () => { alive = false; source.close(); };
  }, deps);

  return { data, error };
}

export function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
