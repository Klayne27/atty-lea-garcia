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
  form.append("folder", "journal_entries");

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

export const useGetJournalList = (accessKey) => {
  const {
    data: entries,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["journal-list"],
    queryFn: () => jFetch("/", accessKey),
    select: (data) => data.entries,
    enabled: !!accessKey,
    staleTime: 30_000,
    retry: (count, err) => err?.status !== 401 && count < 2,
  });
  return { entries, isLoading, isError, error };
};

export const useGetJournalEntryDetail = (accessKey, entryId) => {
  const { data: entry, isLoading: loadingEntry } = useQuery({
    queryKey: ["journal-entry", entryId],
    queryFn: () => jFetch(`/${entryId}`, accessKey),
    select: (data) => data.entry,
    enabled: !!accessKey && !!entryId,
    staleTime: 60_000,
  });

  return { entry, loadingEntry };
};

export const useCreateJournalEntry = (accessKey) => {
  const qc = useQueryClient();
  const { mutateAsync: createEntry, isPending: isCreatingEntry } = useMutation({
    mutationFn: (payload) =>
      jFetch("/", accessKey, { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: (data) => {
      // Prepend optimistic entry to the list cache
      qc.setQueryData(["journal-list"], (old) => {
        if (!old) return old;
        const newItem = {
          _id: data.entry._id,
          title: data.entry.title,
          snippet: data.entry.body,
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

  return { createEntry, isCreatingEntry };
};

export const useUpdateJournalEntry = (accessKey) => {
  const qc = useQueryClient();
  const { mutateAsync: updateEntry } = useMutation({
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

  return { updateEntry };
};

export const useTogglePinJournalEntry = (accessKey) => {
  const qc = useQueryClient();
  const { mutate: pinEntry } = useMutation({
    mutationFn: (id) => jFetch(`/${id}/pin`, accessKey, { method: "PATCH" }),
    onMutate: async (id) => {
      // 1. Cancel outgoing fetches so they don't overwrite our optimistic update
      await qc.cancelQueries({ queryKey: ["journal-list"] });
      await qc.cancelQueries({ queryKey: ["journal-entry", id] });

      // 2. Snapshot the previous values
      const prevList = qc.getQueryData(["journal-list"]);
      const prevEntry = qc.getQueryData(["journal-entry", id]);

      // 3. Optimistically update the List cache
      qc.setQueryData(["journal-list"], (old) => {
        if (!old) return old;
        return {
          ...old,
          entries: old.entries.map((e) =>
            e._id === id ? { ...e, pinned: !e.pinned } : e,
          ),
        };
      });

      // 4. Optimistically update the Detail cache
      qc.setQueryData(["journal-entry", id], (old) => {
        if (!old) return old;
        return { ...old, pinned: !old.pinned };
      });

      return { prevList, prevEntry };
    },
    onError: (err, id, ctx) => {
      // Rollback on error
      if (ctx?.prevList) qc.setQueryData(["journal-list"], ctx.prevList);
      if (ctx?.prevEntry) qc.setQueryData(["journal-entry", id], ctx.prevEntry);
    },
    onSettled: (data, err, id) => {
      // Sync with server regardless of outcome
      qc.invalidateQueries({ queryKey: ["journal-list"] });
      qc.invalidateQueries({ queryKey: ["journal-entry", id] });
    },
  });

  return { pinEntry };
};

export const useDeleteJournalEntry = (accessKey) => {
  const qc = useQueryClient();
  const { mutate: deleteEntry } = useMutation({
    mutationFn: (id) => jFetch(`/${id}`, accessKey, { method: "DELETE" }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["journal-list"] });
      await qc.cancelQueries({ queryKey: ["journal-entry", id] });

      const prevList = qc.getQueryData(["journal-list"]);

      // Optimistically remove from list
      qc.setQueryData(["journal-list"], (old) =>
        old ? { ...old, entries: old.entries.filter((e) => e._id !== id) } : old,
      );

      return { prevList };
    },
    onError: (err, id, ctx) => {
      if (ctx?.prevList) qc.setQueryData(["journal-list"], ctx.prevList);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["journal-list"] });
    },
  });

  return { deleteEntry };
};
