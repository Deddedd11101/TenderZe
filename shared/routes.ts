import { z } from 'zod';
import { insertTenderSchema, insertCustomerSchema, insertColumnSchema, tenders, customers, columns } from './schema';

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
    get: {
      method: 'GET' as const,
      path: '/api/tenders/:id' as const,
      responses: {
        200: z.custom<typeof tenders.$inferSelect>(),
        404: errorSchemas.notFound,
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
  customers: {
    list: {
      method: 'GET' as const,
      path: '/api/customers' as const,
      responses: {
        200: z.array(z.custom<typeof customers.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/customers' as const,
      input: insertCustomerSchema,
      responses: {
        201: z.custom<typeof customers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/customers/:id' as const,
      input: insertCustomerSchema.partial(),
      responses: {
        200: z.custom<typeof customers.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/customers/:id' as const,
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

export type TenderResponse = z.infer<typeof api.tenders.create.responses[201]>;
export type ColumnResponse = z.infer<typeof api.columns.create.responses[201]>;
export type CustomerResponse = z.infer<typeof api.customers.create.responses[201]>;
