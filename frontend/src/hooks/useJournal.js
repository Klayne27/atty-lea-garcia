import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

// ─── Core fetcher (injects the journal key on every request) ─────────────────
const jFetch = async (url, accessKey, options = {}) => {
  const res = await fetch(`${API_BASE}/journal${url}`, {
    headers: {
      "Content-Type": "application/json",
      "x-journal-key": accessKey,
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || `API error: ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return data;
};

// ─── Direct Cloudinary upload (unsigned preset) ──────────────────────────────
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const uploadToCloudinary = async (file) => {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      "Cloudinary env vars missing (VITE_CLOUDINARY_CLOUD_NAME / VITE_CLOUDINARY_UPLOAD_PRESET)",
    );
  }

  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);
  form.append("folder", "journal");

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || "Cloudinary upload failed");
  }

  const data = await res.json();
  return { url: data.secure_url, publicId: data.public_id };
};

// ─── Hooks ───────────────────────────────────────────────────────────────────

/**
 * Fetch the sidebar list — snippets only, fast.
 */
export const useJournalList = (accessKey) =>
  useQuery({
    queryKey: ["journal-list"],
    queryFn: () => jFetch("/", accessKey),
    select: (data) => data.entries,
    enabled: !!accessKey,
    staleTime: 30_000,
    retry: (count, err) => err?.status !== 401 && count < 2,
  });

/**
 * Fetch the full body + images for a single entry.
 */
export const useJournalEntry = (accessKey, entryId) =>
  useQuery({
    queryKey: ["journal-entry", entryId],
    queryFn: () => jFetch(`/${entryId}`, accessKey),
    select: (data) => data.entry,
    enabled: !!accessKey && !!entryId,
    staleTime: 60_000,
  });

/**
 * Create a new journal entry.
 */
export const useCreateEntry = (accessKey) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) =>
      jFetch("/", accessKey, { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: (data) => {
      // Prepend optimistic entry to the list cache
      qc.setQueryData(["journal-list"], (old) => {
        if (!old) return old;
        const newItem = {
          _id: data.entry._id,
          title: data.entry.title,
          snippet: data.entry.body?.replace(/<[^>]+>/g, "").slice(0, 120) ?? "",
          mood: data.entry.mood,
          pinned: data.entry.pinned,
          imageCount: data.entry.images?.length ?? 0,
          createdAt: data.entry.createdAt,
          updatedAt: data.entry.updatedAt,
        };
        return { ...old, entries: [newItem, ...old.entries] };
      });
      qc.invalidateQueries({ queryKey: ["journal-list"] });
    },
  });
};

/**
 * Update title, body, images, or mood on an existing entry.
 */
export const useUpdateEntry = (accessKey) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) =>
      jFetch(`/${id}`, accessKey, { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: (data, variables) => {
      // Update the detail cache immediately
      qc.setQueryData(["journal-entry", variables.id], (old) =>
        old ? { ...old, entry: data.entry } : old,
      );
      qc.invalidateQueries({ queryKey: ["journal-list"] });
    },
  });
};

/**
 * Toggle pinned status.
 */
export const usePinEntry = (accessKey) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => jFetch(`/${id}/pin`, accessKey, { method: "PATCH" }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["journal-list"] });
      qc.invalidateQueries({ queryKey: ["journal-entry", id] });
    },
  });
};

/**
 * Delete an entry and remove it from both caches.
 */
export const useDeleteEntry = (accessKey) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => jFetch(`/${id}`, accessKey, { method: "DELETE" }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["journal-list"] });
      const prev = qc.getQueryData(["journal-list"]);
      qc.setQueryData(["journal-list"], (old) =>
        old ? { ...old, entries: old.entries.filter((e) => e._id !== id) } : old,
      );
      return { prev };
    },
    onError: (_, __, ctx) => {
      if (ctx?.prev) qc.setQueryData(["journal-list"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["journal-list"] }),
  });
};
