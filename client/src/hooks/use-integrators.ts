
  import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
  import { api, buildUrl } from "@shared/routes";
  import type { InsertIntegrator } from "@shared/schema";

  export function useIntegrators() {
    return useQuery({
      queryKey: [api.integrators.list.path],
      queryFn: async () => {
        const res = await fetch(api.integrators.list.path);
        if (!res.ok) throw new Error("Failed to fetch integrators");
        return res.json();
      },
    });
  }

  export function useCreateIntegrator() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (data: InsertIntegrator) => {
        const res = await fetch(api.integrators.create.path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Failed to create integrator");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.integrators.list.path] });
      },
    });
  }

  export function useUpdateIntegrator() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertIntegrator>) => {
        const url = buildUrl(api.integrators.update.path, { id });
        const res = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error("Failed to update integrator");
        return res.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.integrators.list.path] });
      },
    });
  }

  export function useDeleteIntegrator() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (id: number) => {
        const url = buildUrl(api.integrators.delete.path, { id });
        const res = await fetch(url, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete integrator");
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [api.integrators.list.path] });
      },
    });
  }
  