import { vi } from "vitest";

interface MockQueryResult {
  data: unknown;
  error: unknown;
  count?: number;
}

/**
 * Creates a chainable Supabase query builder mock.
 * Terminal methods (.single(), implicit await via range()) resolve to the configured result.
 */
function createMockQueryBuilder(result: MockQueryResult = { data: null, error: null }) {
  const builder: Record<string, unknown> = {};
  const chainMethods = [
    "select", "insert", "update", "delete", "upsert",
    "eq", "neq", "gt", "lt", "gte", "lte",
    "like", "ilike", "is", "in", "or", "not",
    "order", "limit", "range", "filter",
    "match", "textSearch",
  ];

  for (const method of chainMethods) {
    builder[method] = vi.fn().mockReturnValue(builder);
  }

  // Terminal methods that resolve the promise
  builder.single = vi.fn().mockResolvedValue(result);
  builder.maybeSingle = vi.fn().mockResolvedValue(result);

  // Make the builder itself thenable (for queries without .single())
  builder.then = (resolve: (value: MockQueryResult) => void) => {
    return Promise.resolve(result).then(resolve);
  };

  return builder;
}

function createMockStorageBucket(publicUrl: string = "https://example.com/image.jpg") {
  return {
    upload: vi.fn().mockResolvedValue({ data: { path: "test/image.jpg" }, error: null }),
    getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl } }),
    download: vi.fn().mockResolvedValue({ data: new Blob(), error: null }),
    remove: vi.fn().mockResolvedValue({ data: null, error: null }),
  };
}

export interface MockSupabaseOverrides {
  queryResult?: MockQueryResult;
  authUser?: { id: string; email: string } | null;
  storageUrl?: string;
}

export function createMockSupabaseClient(overrides: MockSupabaseOverrides = {}) {
  const {
    queryResult = { data: null, error: null },
    authUser = { id: "user-1", email: "test@example.com" },
    storageUrl = "https://example.com/image.jpg",
  } = overrides;

  const storageBucket = createMockStorageBucket(storageUrl);

  return {
    from: vi.fn().mockReturnValue(createMockQueryBuilder(queryResult)),
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: authUser },
        error: null,
      }),
      signInWithPassword: vi.fn().mockResolvedValue({ error: null }),
      signInWithOAuth: vi.fn().mockResolvedValue({ error: null }),
      signUp: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    storage: {
      from: vi.fn().mockReturnValue(storageBucket),
    },
    channel: vi.fn().mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
    }),
    removeChannel: vi.fn(),
  };
}
