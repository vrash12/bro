// app/hooks/useSocial.ts
import { useEffect, useRef, useState, useCallback } from "react";
import { getSocket } from "../app/libs/socket";
import { useAuth } from "./useAuth";

export type FeedItem = {
  id: number; user_id: number; content: string; media_url?: string | null;
  privacy: string; like_count: number; comment_count: number; created_at: string;
  viewer_has_liked: boolean;
};

export function useSocialFeed() {
  const { api } = useAuth();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef<any>(null);

  const load = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const r = await api.get("/api/social/feed", { params: reset ? {} : { cursor } });
      if (reset) setItems(r.data.items);
      else setItems(prev => [...prev, ...r.data.items]);
      setCursor(r.data.next_cursor);
    } finally {
      setLoading(false);
    }
  }, [api, cursor]);

  useEffect(() => {
    (async () => {
      const s = await getSocket();
      socketRef.current = s;

      s.on("feed:new_post", (post: FeedItem) => setItems(prev => [post, ...prev]));
      s.on("feed:like_updated", ({ post_id, delta }: { post_id: number; delta: number }) =>
        setItems(prev => prev.map(p => p.id === post_id ? { ...p, like_count: p.like_count + delta } : p))
      );
      s.on("feed:new_comment", ({ post_id }: { post_id: number }) =>
        setItems(prev => prev.map(p => p.id === post_id ? { ...p, comment_count: p.comment_count + 1 } : p))
      );
    })();
    return () => { socketRef.current?.off?.(); };
  }, []);

  const createPost = useCallback(async (payload: { content?: string; media_url?: string; privacy?: string }) => {
    const r = await api.post("/api/social/posts", payload);
    // optimistic: server also broadcasts via socket; but update immediately
    setItems(prev => [r.data, ...prev]);
  }, [api]);

  const like = useCallback(async (postId: number) => { await api.post(`/api/social/posts/${postId}/like`); }, [api]);
  const unlike = useCallback(async (postId: number) => { await api.delete(`/api/social/posts/${postId}/like`); }, [api]);

  return { items, loading, load, canLoadMore: !!cursor, createPost, like, unlike };
}

export function useComments(postId: number) {
  const { api } = useAuth();
  const [comments, setComments] = useState<{ id:number; body:string; user_id:number; created_at:string }[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const r = await api.get(`/api/social/posts/${postId}/comments`, { params: { offset: reset ? 0 : page * 20, limit: 20 } });
      setComments(reset ? r.data.items : [...comments, ...r.data.items]);
      setPage(prev => reset ? 1 : prev + 1);
    } finally { setLoading(false); }
  }, [api, postId, page, comments]);

  const add = useCallback(async (body: string) => {
    const r = await api.post(`/api/social/posts/${postId}/comments`, { body });
    setComments(prev => [...prev, r.data]);
  }, [api, postId]);

  return { comments, loading, load, add };
}

export function useFollow() {
  const { api } = useAuth();
  return {
    follow: (id: number) => api.post(`/api/social/follow/${id}`),
    unfollow: (id: number) => api.delete(`/api/social/follow/${id}`),
    profile: (id: number) => api.get(`/api/social/users/${id}`),
    search: (q: string) => api.get(`/api/social/users/search`, { params: { q } }),
  };
}
