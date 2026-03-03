import { z } from 'zod';
import { insertTenderSchema, insertIntegratorSchema, insertColumnSchema, insertIntegratorTabSchema, tenders, integrators, columns, integratorTabs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  tenders: {
    list: {
      method: 'GET' as const,
      path: '/api/tenders' as const,
      responses: {
        200: z.array(z.custom<typeof tenders.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tenders' as const,
      input: insertTenderSchema,
      responses: {
        201: z.custom<typeof tenders.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/tenders/:id' as const,
      input: insertTenderSchema.partial(),
      responses: {
        200: z.custom<typeof tenders.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tenders/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    archive: {
      method: 'POST' as const,
      path: '/api/tenders/:id/archive' as const,
      responses: {
        200: z.custom<typeof tenders.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  columns: {
    list: {
      method: 'GET' as const,
      path: '/api/columns' as const,
      responses: {
        200: z.array(z.custom<typeof columns.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/columns' as const,
      input: insertColumnSchema,
      responses: {
        201: z.custom<typeof columns.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/columns/:id' as const,
      input: insertColumnSchema.partial(),
      responses: {
        200: z.custom<typeof columns.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/columns/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  integratorTabs: {
    list: {
      method: 'GET' as const,
      path: '/api/integrator-tabs' as const,
      responses: {
        200: z.array(z.custom<typeof integratorTabs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/integrator-tabs' as const,
      input: insertIntegratorTabSchema,
      responses: {
        201: z.custom<typeof integratorTabs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/integrator-tabs/:id' as const,
      input: insertIntegratorTabSchema.partial(),
      responses: {
        200: z.custom<typeof integratorTabs.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/integrator-tabs/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  integrators: {
    list: {
      method: 'GET' as const,
      path: '/api/integrators' as const,
      responses: {
        200: z.array(z.custom<typeof integrators.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/integrators' as const,
      input: insertIntegratorSchema,
      responses: {
        201: z.custom<typeof integrators.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/integrators/:id' as const,
      input: insertIntegratorSchema.partial(),
      responses: {
        200: z.custom<typeof integrators.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/integrators/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
