import { listPaginated } from "./base";
import type { ElateRequestExecutor } from "../request";
import type {
  EntityDeleteResponse,
  ObjectiveRelationshipCollectionResponse,
  ObjectiveRelationshipCreateRequest,
  ObjectiveRelationshipResponse,
  PaginationParams,
} from "../types";

/** Relationships attached to objectives. */
export class ObjectiveRelationshipsResource {
  constructor(private readonly request: ElateRequestExecutor) {}

  list(
    objectiveId: number,
    params: PaginationParams,
  ): Promise<ObjectiveRelationshipCollectionResponse> {
    return listPaginated<ObjectiveRelationshipCollectionResponse>(
      this.request,
      this.path(objectiveId),
      params,
    );
  }

  create(
    objectiveId: number,
    request: ObjectiveRelationshipCreateRequest,
  ): Promise<ObjectiveRelationshipResponse> {
    return this.request({
      method: "POST",
      path: this.path(objectiveId),
      body: request,
    });
  }

  delete(
    objectiveId: number,
    relationshipId: number,
  ): Promise<EntityDeleteResponse> {
    return this.request({
      method: "DELETE",
      path: `${this.path(objectiveId)}/${relationshipId}`,
    });
  }

  private path(objectiveId: number): string {
    return `/api/v1/objectives/${objectiveId}/objective_relationships`;
  }
}
