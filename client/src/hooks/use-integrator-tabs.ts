import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { IntegratorTab, InsertIntegratorTab, UpdateIntegratorTabRequest } from "@shared/schema";
import { api, buildUrl } from "@shared/routes";

export function useIntegratorTabs() {
  return useQuery<IntegratorTab[]>({
    queryKey: [api.integratorTabs.list.path],
  });
}

export function useCreateIntegratorTab() {
  return useMutation({
    mutationFn: async (tab: InsertIntegratorTab) => {
      const res = await apiRequest(api.integratorTabs.create.method, api.integratorTabs.create.path, tab);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.integratorTabs.list.path] });
    },
  });
}

export function useUpdateIntegratorTab() {
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateIntegratorTabRequest) => {
      const res = await apiRequest(api.integratorTabs.update.method, buildUrl(api.integratorTabs.update.path, { id }), updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.integratorTabs.list.path] });
    },
  });
}

export function useDeleteIntegratorTab() {
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(api.integratorTabs.delete.method, buildUrl(api.integratorTabs.delete.path, { id }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.integratorTabs.list.path] });
    },
  });
}
