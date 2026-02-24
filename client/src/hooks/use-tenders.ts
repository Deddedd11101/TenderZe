import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertTender } from "@shared/schema";

export function useTenders() {
  return useQuery({
    queryKey: [api.tenders.list.path],
    queryFn: async () => {
      const res = await fetch(api.tenders.list.path);
      if (!res.ok) throw new Error("Failed to fetch tenders");
      const data = await res.json();
      return api.tenders.list.responses[200].parse(data);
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
      return api.tenders.create.responses[201].parse(await res.json());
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
      return api.tenders.update.responses[200].parse(await res.json());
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
