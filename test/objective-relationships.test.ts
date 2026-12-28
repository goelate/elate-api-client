import { describe, expect, it, vi } from "vitest";
import { ElateClient } from "../src";
import type {
  ObjectiveRelationshipCollectionResponse,
  ObjectiveRelationshipResponse,
} from "../src";

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

describe("objective relationships resource", () => {
  it("lists relationships with bracketed pagination at the nested objective path", async () => {
    const response: ObjectiveRelationshipCollectionResponse = {
      entity: "objective_relationships",
      results: [
        {
          id: 9,
          fromObjectiveId: 12,
          toObjectiveId: 34,
          createdAt: "2026-01-01T00:00:00Z",
          updatedAt: "2026-01-01T00:00:00Z",
        },
      ],
      metadata: { page: 0, limit: 25 },
    };
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      jsonResponse(response),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });

    await expect(
      client.objectiveRelationships.list(12, { page: 0, limit: 25 }),
    ).resolves.toEqual(response);

    expect(fetch).toHaveBeenCalledWith(
      "https://api.goelate.com/api/v1/objectives/12/objective_relationships?page%5Bpage%5D=0&page%5Blimit%5D=25",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("creates a relationship using only the endpoint IDs", async () => {
    const response: ObjectiveRelationshipResponse = {
      entity: "objective_relationships",
      results: {
        id: 9,
        fromObjectiveId: 12,
        toObjectiveId: 34,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-01T00:00:00Z",
      },
    };
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      jsonResponse(response),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });

    await expect(
      client.objectiveRelationships.create(12, {
        objective_relationship: {
          from_objective_id: 12,
          to_objective_id: 34,
        },
      }),
    ).resolves.toEqual(response);

    expect(fetch).toHaveBeenCalledWith(
      "https://api.goelate.com/api/v1/objectives/12/objective_relationships",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          objective_relationship: {
            from_objective_id: 12,
            to_objective_id: 34,
          },
        }),
      }),
    );
  });

  it("deletes using the relationship record ID", async () => {
    const response = { entity: "objective_relationships", results: { id: 9 } };
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      jsonResponse(response),
    );
    const client = new ElateClient({
      baseUrl: "https://api.goelate.com",
      apiKey: "test-key",
      fetch,
    });

    await expect(client.objectiveRelationships.delete(12, 9)).resolves.toEqual(
      response,
    );

    expect(fetch).toHaveBeenCalledWith(
      "https://api.goelate.com/api/v1/objectives/12/objective_relationships/9",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
