import { afterEach, describe, expect, it, vi } from "vitest";
import packageJson from "../package.json" with { type: "json" };
import { ElateClient, ElateApiError } from "../src";
import { dateRangePaginationQuery, filterQuery } from "../src/resources/base";
import type {
  Blocker,
  BlockerUpdateRequest,
  Step,
  StepUpdateRequest,
  Tag,
  TagCollectionResponse,
  TagResourceType,
  TagResponse,
} from "../src";

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
    ...init,
  });
}

function createFetch(response: Response): typeof fetch {
  return vi.fn(async () => response) as unknown as typeof fetch;
}

function firstFetchCall(fetchImpl: typeof fetch): [string, RequestInit] {
  const mock = vi.mocked(fetchImpl);
  const call = mock.mock.calls[0];

  if (!call) {
    throw new Error("Expected fetch to be called");
  }

  return call as [string, RequestInit];
}

const priorityTag = {
  id: 42,
  name: "Priority",
  color: "#3366FF",
  organizationId: 7,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
} satisfies Tag;
const tagResponse = {
  entity: "tags",
  results: priorityTag,
} satisfies TagResponse;
const tagCollection = {
  entity: "tags",
  results: [priorityTag],
  metadata: { page: 0, limit: 25 },
} satisfies TagCollectionResponse;

const deliveryRecord = {
  id: 42,
  name: "Confirm delivery date",
  groupId: 7,
  objectiveId: 22,
  tacticId: null,
  ownerId: null,
  dueDate: "2027-01-15",
  completedAt: null,
  createdAt: "2026-12-14T00:00:00Z",
  updatedAt: "2026-12-14T00:00:00Z",
} satisfies Blocker & Step;

describe("ElateClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("serializes scalar, indexed, and nested filter query parameters", () => {
    expect(
      filterQuery({
        "filter[search_text]": "new customer",
        "filter[lifecycle_stage]": { 0: "Draft", 1: "Active" },
        "filter[created_at][0][operator]": "range",
        "filter[created_at][0][value]": { 0: "2026-04-01" },
        "filter[omitted]": undefined,
      }),
    ).toEqual({
      "filter[search_text]": "new customer",
      "filter[lifecycle_stage][0]": "Draft",
      "filter[lifecycle_stage][1]": "Active",
      "filter[created_at][0][operator]": "range",
      "filter[created_at][0][value][0]": "2026-04-01",
    });
  });

  it("combines filters with date range and pagination query parameters", () => {
    expect({
      ...dateRangePaginationQuery({
        start: "2026-01-01",
        end: "2026-03-31",
        page: 2,
        limit: 25,
      }),
      ...filterQuery({ "filter[lifecycle_stage]": { 0: "Draft" } }),
    }).toEqual({
      start: "2026-01-01",
      end: "2026-03-31",
      "page[page]": 2,
      "page[limit]": 25,
      "filter[lifecycle_stage][0]": "Draft",
    });
  });

  it("forwards filters across all indexed list resource families", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      jsonResponse({
        entity: "records",
        results: [],
        metadata: { page: 0, limit: 10 },
      }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });
    const page = { page: 0, limit: 10 };
    const range = { ...page, start: "2026-01-01", end: "2026-03-31" };

    await client.objectives.list({
      ...range,
      filters: {
        "filter[lifecycle_stage]": {
          0: "Draft",
          1: "Active",
          2: "Closed",
          3: "Draft",
        },
      },
    });
    await client.metrics.list({
      ...range,
      filters: { "filter[has_group]": false },
    });
    await client.goals.list({
      ...range,
      filters: { "filter[has_group]": false },
    });
    await client.themes.list({
      ...range,
      filters: { "filter[search_text]": "strategy" },
    });
    await client.tactics.list({
      ...range,
      filters: {
        "filter[lifecycle_stage]": {
          0: "Closed",
          1: "Active",
          2: "Closed",
        },
      },
    });
    await client.groups.list({
      ...page,
      filters: { "filter[name]": "Product" },
    });
    await client.savedViews.list({
      ...page,
      filters: { "filter[user_id]": 7 },
    });
    await client.users.list({
      ...page,
      filters: { "filter[role]": { 0: "owner" } },
    });

    const urls = vi.mocked(fetch).mock.calls.map(([url]) => url);
    expect(urls).toEqual([
      "https://api.goelate.com/api/v1/objectives?start=2026-01-01&end=2026-03-31&page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Blifecycle_stage%5D%5B0%5D=Draft&filter%5Blifecycle_stage%5D%5B1%5D=Active&filter%5Blifecycle_stage%5D%5B2%5D=Closed&filter%5Blifecycle_stage%5D%5B3%5D=Draft",
      "https://api.goelate.com/api/v1/metrics?start=2026-01-01&end=2026-03-31&page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Bhas_group%5D=false",
      "https://api.goelate.com/api/v1/goals?start=2026-01-01&end=2026-03-31&page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Bhas_group%5D=false",
      "https://api.goelate.com/api/v1/themes?page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Bsearch_text%5D=strategy",
      "https://api.goelate.com/api/v1/tactics?start=2026-01-01&end=2026-03-31&page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Blifecycle_stage%5D%5B0%5D=Closed&filter%5Blifecycle_stage%5D%5B1%5D=Active&filter%5Blifecycle_stage%5D%5B2%5D=Closed",
      "https://api.goelate.com/api/v1/groups?page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Bname%5D=Product",
      "https://api.goelate.com/api/v1/saved_views?page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Buser_id%5D=7",
      "https://api.goelate.com/api/v1/users?page%5Bpage%5D=0&page%5Blimit%5D=10&filter%5Brole%5D%5B0%5D=owner",
    ]);
  });

  it.each(["blockers", "steps"] as const)(
    "lists %s with pagination and independent or combined parent filters",
    async (resource) => {
      const endpoint = `https://api.goelate.com/api/v1/${resource}`;
      const collection = {
        entity: resource,
        results: [deliveryRecord],
        metadata: { page: 0, limit: 25 },
      };
      const fetch = vi.fn<typeof globalThis.fetch>(async () =>
        jsonResponse(collection),
      );
      const client = new ElateClient({
        baseUrl: "https://api.goelate.com",
        apiKey: "test-key",
        fetch,
      });
      const page = { page: 0, limit: 25 };

      await expect(client[resource].list(page)).resolves.toEqual(collection);
      await client[resource].list({ ...page, objectiveId: 22 });
      await client[resource].list({ ...page, tacticId: 31 });
      await client[resource].list({ ...page, objectiveId: 22, tacticId: 31 });

      const paginated = `${endpoint}?page%5Bpage%5D=0&page%5Blimit%5D=25`;
      const get = expect.objectContaining({ method: "GET" });
      expect(fetch).toHaveBeenNthCalledWith(1, paginated, get);
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        `${paginated}&filter%5Bobjective_id%5D=22`,
        get,
      );
      expect(fetch).toHaveBeenNthCalledWith(
        3,
        `${paginated}&filter%5Btactic_id%5D=31`,
        get,
      );
      expect(fetch).toHaveBeenNthCalledWith(
        4,
        `${paginated}&filter%5Bobjective_id%5D=22&filter%5Btactic_id%5D=31`,
        get,
      );
    },
  );

  it.each([
    ["blockers", "blocker"],
    ["steps", "step"],
  ] as const)(
    "creates, gets, updates tactic links, and deletes %s",
    async (resource, key) => {
      const endpoint = `https://api.goelate.com/api/v1/${resource}`;
      const member = `${endpoint}/42`;
      const item = { entity: resource, results: deliveryRecord };
      const moved = {
        entity: resource,
        results: { ...deliveryRecord, objectiveId: 25, tacticId: 32 },
      };
      const detached = {
        entity: resource,
        results: { ...moved.results, tacticId: null },
      };
      const deleted = { entity: resource, results: { id: 42 } };
      const conflict = {
        message: "The tactic link changed. Retry the request.",
      };
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(jsonResponse(item, { status: 201 }))
        .mockResolvedValueOnce(jsonResponse(item))
        .mockResolvedValueOnce(jsonResponse(moved))
        .mockResolvedValueOnce(jsonResponse(detached))
        .mockResolvedValueOnce(jsonResponse(conflict, { status: 409 }))
        .mockResolvedValueOnce(jsonResponse(deleted))
        .mockResolvedValueOnce(new Response(null, { status: 404 }));
      const client = new ElateClient({
        baseUrl: "https://api.goelate.com",
        apiKey: "test-key",
        fetch,
      });
      const create = {
        name: deliveryRecord.name,
        due_date: deliveryRecord.dueDate,
        group_id: 7,
        objective_id: 22,
      };
      const move = { objective_id: 25, tactic_id: 32 };
      const detach = { tactic_id: null };
      const update = (
        fields: BlockerUpdateRequest["blocker"] & StepUpdateRequest["step"],
      ) =>
        key === "blocker"
          ? client.blockers.update(42, { blocker: fields })
          : client.steps.update(42, { step: fields });

      await expect(
        key === "blocker"
          ? client.blockers.create({ blocker: create })
          : client.steps.create({ step: create }),
      ).resolves.toEqual(item);
      await expect(client[resource].get(42)).resolves.toEqual(item);
      await expect(update(move)).resolves.toEqual(moved);
      await expect(update(detach)).resolves.toEqual(detached);
      await expect(update(move)).rejects.toMatchObject({
        name: "ElateApiError",
        status: 409,
        body: conflict,
      });
      await expect(client[resource].delete(42)).resolves.toEqual(deleted);
      await expect(client[resource].get(42)).rejects.toMatchObject({
        name: "ElateApiError",
        status: 404,
      });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        endpoint,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ [key]: create }),
        }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        member,
        expect.objectContaining({ method: "GET" }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        3,
        member,
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ [key]: move }),
        }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        4,
        member,
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ [key]: detach }),
        }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        6,
        member,
        expect.objectContaining({ method: "DELETE" }),
      );
    },
  );

  it("lists, gets, creates, partially updates, and deletes organization tags", async () => {
    const endpoint = "https://api.goelate.com/api/v1/tags";
    const renamed = {
      ...tagResponse,
      results: { ...priorityTag, name: "Urgent" },
    };
    const cleared = {
      ...renamed,
      results: { ...renamed.results, color: null },
    };
    const deleted = { entity: "tags", results: { id: 42 } };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse(tagCollection))
      .mockResolvedValueOnce(jsonResponse(tagResponse))
      .mockResolvedValueOnce(jsonResponse(tagResponse, { status: 201 }))
      .mockResolvedValueOnce(jsonResponse(renamed))
      .mockResolvedValueOnce(jsonResponse(cleared))
      .mockResolvedValueOnce(jsonResponse(deleted));
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });
    const create = {
      tag: { name: priorityTag.name, color: priorityTag.color },
    };
    const rename = { tag: { name: "Urgent" } };
    const clearColor = { tag: { color: null } };

    await expect(client.tags.list({ page: 0, limit: 25 })).resolves.toEqual(
      tagCollection,
    );
    await expect(client.tags.get(42)).resolves.toEqual(tagResponse);
    await expect(client.tags.create(create)).resolves.toEqual(tagResponse);
    await expect(client.tags.update(42, rename)).resolves.toEqual(renamed);
    await expect(client.tags.update(42, clearColor)).resolves.toEqual(cleared);
    await expect(client.tags.delete(42)).resolves.toEqual(deleted);

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      `${endpoint}?page%5Bpage%5D=0&page%5Blimit%5D=25`,
      expect.objectContaining({ method: "GET" }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      `${endpoint}/42`,
      expect.objectContaining({ method: "GET" }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      endpoint,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(create),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      4,
      `${endpoint}/42`,
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify(rename),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      5,
      `${endpoint}/42`,
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify(clearColor),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      6,
      `${endpoint}/42`,
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it.each(["objectives", "metrics", "tactics"] satisfies TagResourceType[])(
    "lists, attaches, and detaches tags on %s",
    async (resource) => {
      const endpoint = `https://api.goelate.com/api/v1/${resource}/123/tags`;
      const detached = { entity: "tags", results: { id: 42 } };
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(jsonResponse(tagCollection))
        .mockResolvedValueOnce(jsonResponse(tagResponse, { status: 201 }))
        .mockResolvedValueOnce(jsonResponse(tagResponse))
        .mockResolvedValueOnce(jsonResponse(detached))
        .mockResolvedValueOnce(new Response(null, { status: 404 }));
      const client = new ElateClient({
        baseUrl: "https://api.goelate.com",
        apiKey: "test-key",
        fetch,
      });

      await expect(
        client.entityTags.list(resource, 123, { page: 0, limit: 25 }),
      ).resolves.toEqual(tagCollection);
      await expect(
        client.entityTags.create(resource, 123, 42),
      ).resolves.toEqual(tagResponse);
      await expect(
        client.entityTags.create(resource, 123, 42),
      ).resolves.toEqual(tagResponse);
      await expect(
        client.entityTags.delete(resource, 123, 42),
      ).resolves.toEqual(detached);
      await expect(
        client.entityTags.delete(resource, 123, 42),
      ).rejects.toMatchObject({ status: 404 });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        `${endpoint}?page%5Bpage%5D=0&page%5Blimit%5D=25`,
        expect.objectContaining({ method: "GET" }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        endpoint,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ tag: { tag_id: 42 } }),
        }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        4,
        `${endpoint}/42`,
        expect.objectContaining({
          method: "DELETE",
        }),
      );
    },
  );

  it.each(["objectives", "metrics", "tactics"] as const)(
    "manages owners through the %s relationship endpoints",
    async (resource) => {
      const parentIdKey = {
        objectives: "objectiveId",
        metrics: "metricId",
        tactics: "tacticId",
      }[resource];
      const owner = {
        id: 7,
        userId: 42,
        [parentIdKey]: 123,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-01T00:00:00Z",
      };
      const entity = `${resource.slice(0, -1)}_owners`;
      const list = {
        entity,
        results: [owner],
        metadata: { page: 0, limit: 25 },
      };
      const single = { entity, results: owner };
      const removed = { entity, results: { id: owner.id } };
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(jsonResponse(list))
        .mockResolvedValueOnce(jsonResponse(single, { status: 201 }))
        .mockResolvedValueOnce(jsonResponse(single))
        .mockResolvedValueOnce(jsonResponse(removed))
        .mockResolvedValueOnce(new Response(null, { status: 404 }));
      const client = new ElateClient({
        baseUrl: "https://api.goelate.com",
        apiKey: "test-key",
        fetch,
      });
      const endpoint = `https://api.goelate.com/api/v1/${resource}/123/owners`;

      await expect(
        client.owners.list(resource, 123, { page: 0, limit: 25 }),
      ).resolves.toEqual(list);
      await expect(client.owners.create(resource, 123, 42)).resolves.toEqual(
        single,
      );
      await expect(client.owners.create(resource, 123, 42)).resolves.toEqual(
        single,
      );
      await expect(client.owners.delete(resource, 123, 42)).resolves.toEqual(
        removed,
      );
      await expect(
        client.owners.delete(resource, 123, 42),
      ).rejects.toMatchObject({
        status: 404,
      });

      expect(fetch).toHaveBeenNthCalledWith(
        1,
        `${endpoint}?page%5Bpage%5D=0&page%5Blimit%5D=25`,
        expect.objectContaining({ method: "GET" }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        endpoint,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ owner: { user_id: 42 } }),
        }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        4,
        `${endpoint}/42`,
        expect.objectContaining({ method: "DELETE" }),
      );
    },
  );

  it("lists objective metrics and creates and removes them by metric ID", async () => {
    const endpoint =
      "https://api.goelate.com/api/v1/objectives/123/objective_metrics";
    const entity = "objective_metrics";
    const objectiveMetric = { objectiveId: 123, metricId: 42, order: 0 };
    const list = {
      entity,
      results: [objectiveMetric],
      metadata: { page: 0, limit: 25 },
    };
    const created = { entity, results: objectiveMetric };
    const removed = { entity, results: { id: 7 } };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(jsonResponse(list))
      .mockResolvedValueOnce(jsonResponse(created, { status: 201 }))
      .mockResolvedValueOnce(jsonResponse(removed))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });

    await expect(
      client.objectiveMetrics.list(123, { page: 0, limit: 25 }),
    ).resolves.toEqual(list);
    await expect(client.objectiveMetrics.create(123, 42)).resolves.toEqual(
      created,
    );
    await expect(client.objectiveMetrics.delete(123, 42)).resolves.toEqual(
      removed,
    );
    await expect(client.objectiveMetrics.delete(123, 42)).rejects.toMatchObject(
      {
        status: 404,
      },
    );

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      `${endpoint}?page%5Bpage%5D=0&page%5Blimit%5D=25`,
      expect.objectContaining({ method: "GET" }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      endpoint,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ objective_metric: { metric_id: 42 } }),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      `${endpoint}/42`,
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("sends auth headers and bracketed pagination query parameters", async () => {
    const fetchImpl = createFetch(
      jsonResponse({
        entity: "objectives",
        results: [],
        metadata: { page: 0, limit: 25 },
      }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    await client.objectives.list({
      start: "2026-01-01",
      end: "2026-03-31",
      page: 0,
      limit: 25,
    });

    const [url, init] = firstFetchCall(fetchImpl);
    const headers = init.headers as Headers;

    expect(url).toBe(
      "https://api.goelate.com/api/v1/objectives?start=2026-01-01&end=2026-03-31&page%5Bpage%5D=0&page%5Blimit%5D=25",
    );
    expect(init.method).toBe("GET");
    expect(headers.get("authorization")).toBe("Bearer test-key");
    expect(headers.get("accept")).toBe("application/json");
  });

  it("lists, reads, creates, updates, and deletes resolutions", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ entity: "resolutions", results: [] }),
    ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    await client.resolutions.list({ objectiveId: 12, page: 0, limit: 5 });
    await client.resolutions.get(19);
    await client.resolutions.create({
      resolution: {
        objective_id: 12,
        was_success: true,
        scale: 4,
        json_content: { type: "doc", content: [] },
      },
    });
    await client.resolutions.update(19, {
      resolution: {
        was_success: false,
        json_content: { type: "doc", content: [] },
      },
    });
    await client.resolutions.delete(19);

    const calls = vi.mocked(fetchImpl).mock.calls as [string, RequestInit][];
    expect(calls.map(([url, init]) => [url, init.method])).toEqual([
      [
        "https://api.goelate.com/api/v1/resolutions?objective_id=12&page%5Bpage%5D=0&page%5Blimit%5D=5",
        "GET",
      ],
      ["https://api.goelate.com/api/v1/resolutions/19", "GET"],
      ["https://api.goelate.com/api/v1/resolutions", "POST"],
      ["https://api.goelate.com/api/v1/resolutions/19", "PATCH"],
      ["https://api.goelate.com/api/v1/resolutions/19", "DELETE"],
    ]);
    expect(calls[2]?.[1].body).toBe(
      JSON.stringify({
        resolution: {
          objective_id: 12,
          was_success: true,
          scale: 4,
          json_content: { type: "doc", content: [] },
        },
      }),
    );
    expect(calls[3]?.[1].body).toBe(
      JSON.stringify({
        resolution: {
          was_success: false,
          json_content: { type: "doc", content: [] },
        },
      }),
    );
  });

  it("serializes JSON request bodies", async () => {
    const fetchImpl = createFetch(
      jsonResponse(
        { entity: "themes", results: { id: 1, name: "Growth" } },
        { status: 201 },
      ),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    await client.themes.create({ theme: { name: "Growth" } });

    const [, init] = firstFetchCall(fetchImpl);
    const headers = init.headers as Headers;

    expect(init.method).toBe("POST");
    expect(headers.get("content-type")).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ theme: { name: "Growth" } }));
  });

  it("preserves caller-provided accept headers", async () => {
    const fetchImpl = createFetch(
      jsonResponse({ entity: "users", results: [] }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      headers: { Accept: "application/vnd.elate+json" },
      maxRetries: 0,
    });

    await client.users.list({ page: 0, limit: 25 });

    const [, init] = firstFetchCall(fetchImpl);
    const headers = init.headers as Headers;
    expect(headers.get("accept")).toBe("application/vnd.elate+json");
  });

  it("sends the package name and version as the default user agent", async () => {
    const fetchImpl = createFetch(
      jsonResponse({ entity: "users", results: [] }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    await client.users.list({ page: 0, limit: 25 });

    const [, init] = firstFetchCall(fetchImpl);
    expect((init.headers as Headers).get("user-agent")).toBe(
      `${packageJson.name}/${packageJson.version}`,
    );
  });

  it("uses a configured user agent when provided", async () => {
    const fetchImpl = createFetch(
      jsonResponse({ entity: "users", results: [] }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      userAgent: "configured-agent/1.0",
      maxRetries: 0,
    });

    await client.users.list({ page: 0, limit: 25 });

    const [, init] = firstFetchCall(fetchImpl);
    expect((init.headers as Headers).get("user-agent")).toBe(
      "configured-agent/1.0",
    );
  });

  it("preserves a caller-provided user agent over the configured value", async () => {
    const fetchImpl = createFetch(
      jsonResponse({ entity: "users", results: [] }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      userAgent: "configured-agent/1.0",
      headers: { "user-agent": "caller-agent/2.0" },
      maxRetries: 0,
    });

    await client.users.list({ page: 0, limit: 25 });

    const [, init] = firstFetchCall(fetchImpl);
    expect((init.headers as Headers).get("user-agent")).toBe(
      "caller-agent/2.0",
    );
  });

  it("throws ElateApiError with parsed JSON body", async () => {
    const fetchImpl = createFetch(
      jsonResponse(
        { message: "Unauthorized" },
        { status: 401, statusText: "Unauthorized" },
      ),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "bad-key",
      fetch: fetchImpl,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).rejects.toMatchObject({
      name: "ElateApiError",
      status: 401,
      body: { message: "Unauthorized" },
    });
  });

  it("preserves non-JSON error text", async () => {
    const fetchImpl = createFetch(
      new Response("Gateway timeout", {
        status: 504,
        statusText: "Gateway Timeout",
      }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    try {
      await client.metrics.list({
        start: "2026-01-01",
        end: "2026-03-31",
        page: 0,
        limit: 25,
      });
      throw new Error("Expected request to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ElateApiError);
      expect((error as ElateApiError).body).toBe("Gateway timeout");
      expect((error as ElateApiError).text).toBe("Gateway timeout");
    }
  });

  it("normalizes rejected fetch calls into ElateApiError", async () => {
    const cause = new TypeError("fetch failed");
    const fetchImpl = vi.fn(async () => {
      throw cause;
    }) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 0,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).rejects.toMatchObject({
      name: "ElateApiError",
      status: 0,
      statusText: "Network Error",
      body: "fetch failed",
      text: "fetch failed",
    });
  });

  it("passes an abort signal that rejects timed out requests", async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(
              new DOMException("The operation was aborted.", "AbortError"),
            ),
          );
        }),
    ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      timeoutMs: 50,
      maxRetries: 0,
    });
    try {
      const request = client.users.list({ page: 0, limit: 25 });
      const expectation = expect(request).rejects.toMatchObject({
        name: "ElateApiError",
        status: 0,
        statusText: "Timeout",
        text: "The operation was aborted.",
      });

      await vi.advanceTimersByTimeAsync(50);
      await expectation;
      expect(fetchImpl).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not attach an abort signal when timeout is disabled", async () => {
    const fetchImpl = vi.fn(
      async (_url: RequestInfo | URL, init?: RequestInit) => {
        expect(init?.signal).toBeUndefined();
        return jsonResponse({ entity: "users", results: [] });
      },
    ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      timeoutMs: 0,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).resolves.toMatchObject({ entity: "users" });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("does not retry abort errors", async () => {
    const abortError = new DOMException(
      "The operation was aborted.",
      "AbortError",
    );
    const fetchImpl = vi.fn(async () => {
      throw abortError;
    }) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 2,
      retryDelayMs: 0,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).rejects.toMatchObject({
      name: "ElateApiError",
      status: 0,
      statusText: "Timeout",
      body: "The operation was aborted.",
      text: "The operation was aborted.",
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("retries rejected fetch calls before succeeding", async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("socket hang up"))
      .mockResolvedValueOnce(
        jsonResponse({ entity: "users", results: [] }),
      ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 1,
      retryDelayMs: 0,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).resolves.toMatchObject({ entity: "users" });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("retries 5xx responses before succeeding", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "unavailable" },
          { status: 503, statusText: "Service Unavailable" },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse({ entity: "users", results: [] }),
      ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 1,
      retryDelayMs: 0,
    });

    await expect(
      client.users.list({ page: 0, limit: 25 }),
    ).resolves.toMatchObject({ entity: "users" });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("uses exponential backoff between retries", async () => {
    vi.useFakeTimers();
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "unavailable" },
          { status: 503, statusText: "Service Unavailable" },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "unavailable" },
          { status: 503, statusText: "Service Unavailable" },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "unavailable" },
          { status: 503, statusText: "Service Unavailable" },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse({ entity: "users", results: [] }),
      ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 3,
      retryDelayMs: 100,
    });

    try {
      const request = client.users.list({ page: 0, limit: 25 });
      await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledTimes(1));

      await vi.advanceTimersByTimeAsync(100);
      expect(fetchImpl).toHaveBeenCalledTimes(2);

      await vi.advanceTimersByTimeAsync(100);
      expect(fetchImpl).toHaveBeenCalledTimes(2);

      await vi.advanceTimersByTimeAsync(100);
      expect(fetchImpl).toHaveBeenCalledTimes(3);

      await vi.advanceTimersByTimeAsync(300);
      expect(fetchImpl).toHaveBeenCalledTimes(3);

      await vi.advanceTimersByTimeAsync(100);
      expect(fetchImpl).toHaveBeenCalledTimes(4);
      await expect(request).resolves.toMatchObject({ entity: "users" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not retry 5xx responses for non-idempotent requests", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(
          { message: "unavailable" },
          { status: 503, statusText: "Service Unavailable" },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse({ entity: "themes", results: { id: 1 } }),
      ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 1,
      retryDelayMs: 0,
    });

    await expect(
      client.themes.create({ theme: { name: "Growth" } }),
    ).rejects.toMatchObject({
      name: "ElateApiError",
      status: 503,
      body: { message: "unavailable" },
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("does not retry rejected fetch calls for non-idempotent requests", async () => {
    const cause = new TypeError("socket hang up");
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(cause)
      .mockResolvedValueOnce(
        jsonResponse({ entity: "themes", results: { id: 1 } }),
      ) as unknown as typeof fetch;
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
      maxRetries: 1,
      retryDelayMs: 0,
    });

    await expect(
      client.themes.create({ theme: { name: "Growth" } }),
    ).rejects.toMatchObject({
      name: "ElateApiError",
      status: 0,
      statusText: "Network Error",
      body: "socket hang up",
      text: "socket hang up",
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("returns report PDF responses as ArrayBuffer", async () => {
    const bytes = new Uint8Array([37, 80, 68, 70]);
    const fetchImpl = createFetch(
      new Response(bytes, {
        status: 200,
        headers: { "content-type": "application/pdf" },
      }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
    });

    const pdf = await client.reports.getPdf(123);

    expect(Array.from(new Uint8Array(pdf))).toEqual([37, 80, 68, 70]);
  });

  it("sends binary accept headers for PDF responses", async () => {
    const bytes = new Uint8Array([37, 80, 68, 70]);
    const fetchImpl = createFetch(
      new Response(bytes, {
        status: 200,
        headers: { "content-type": "application/pdf" },
      }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
    });

    await client.reports.getPdf(123);

    const [, init] = firstFetchCall(fetchImpl);
    const headers = init.headers as Headers;
    expect(headers.get("accept")).toBe("*/*");
  });

  it("serializes include array query parameters", async () => {
    const fetchImpl = createFetch(
      jsonResponse({ entity: "saved_views", results: { id: 1 } }),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch: fetchImpl,
    });

    await client.savedViews.get(1, { include: ["resource"] });

    const [url] = firstFetchCall(fetchImpl);
    expect(url).toBe(
      "https://api.goelate.com/api/v1/saved_views/1?include%5B%5D=resource",
    );
  });

  it("binds the global fetch fallback to globalThis", async () => {
    const fetchImpl = vi.fn(function (this: typeof globalThis) {
      expect(this).toBe(globalThis);
      return Promise.resolve(jsonResponse({ entity: "users", results: [] }));
    }) as unknown as typeof fetch;
    vi.stubGlobal("fetch", fetchImpl);
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
    });

    await client.users.list({ page: 0, limit: 25 });

    expect(fetchImpl).toHaveBeenCalledOnce();
  });
});
