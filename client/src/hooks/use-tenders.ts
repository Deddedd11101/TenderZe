
  import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
  import { api, buildUrl } from "@shared/routes";
  import type { InsertTender } from "@shared/schema";

  export function useTenders(options?: { archived?: boolean; search?: string }) {
  const params = new URLSearchParams();
  
  if (options?.archived) params.append('archived', 'true');
  if (options?.search) params.append('search', options.search);
  
  const path = params.toString() ? `${api.tenders.list.path}?${params}` : api.tenders.list.path;
  
  return useQuery({
    queryKey: [api.tenders.list.path, options],
    queryFn: async () => {
      const res = await fetch(path);
      if (!res.ok) throw new Error("Failed to fetch tenders");
      return res.json();
    },
  });
}

  export function useCreateTender() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (data: InsertTender) => {
        const res = await fetch(api.tenders.create.path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Failed to create tender");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.tenders.list.path] });
      },
    });
  }

  export function useUpdateTender() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertTender>) => {
        const url = buildUrl(api.tenders.update.path, { id });
        const res = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error("Failed to update tender");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.tenders.list.path] });
      },
    });
  }

  export function useArchiveTender() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (id: number) => {
        const url = buildUrl(api.tenders.archive.path, { id });
        const res = await fetch(url, { method: "POST" });
        if (!res.ok) throw new Error("Failed to archive tender");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.tenders.list.path] });
      },
    });
  }

  export function useDeleteTender() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (id: number) => {
        const url = buildUrl(api.tenders.delete.path, { id });
        const res = await fetch(url, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete tender");
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.tenders.list.path] });
      },
    });
  }
  