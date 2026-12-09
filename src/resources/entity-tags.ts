import { listPaginated } from "./base";
import type { ElateRequestExecutor } from "../request";
import type {
  EntityDeleteResponse,
  PaginationParams,
  TagAttachRequest,
  TagCollectionResponse,
  TagResponse,
} from "../types";

export type TagResourceType = "objectives" | "metrics" | "tactics";

/** Tags attached to objectives, metrics, and tactics. */
export class EntityTagsResource {
  constructor(private readonly request: ElateRequestExecutor) {}

  list(
    resourceType: TagResourceType,
    recordId: number,
    params: PaginationParams,
  ): Promise<TagCollectionResponse> {
    return listPaginated(
      this.request,
      this.path(resourceType, recordId),
      params,
    );
  }

  /** Creates the relationship, or returns the tag if already attached. */
  create(
    resourceType: TagResourceType,
    recordId: number,
    tagId: number,
  ): Promise<TagResponse> {
    const body: TagAttachRequest = { tag: { tag_id: tagId } };
    return this.request({
      method: "POST",
      path: this.path(resourceType, recordId),
      body,
    });
  }

  /** Deletes the relationship and returns the ID of the preserved tag. */
  delete(
    resourceType: TagResourceType,
    recordId: number,
    tagId: number,
  ): Promise<EntityDeleteResponse> {
    return this.request({
      method: "DELETE",
      path: `${this.path(resourceType, recordId)}/${tagId}`,
    });
  }

  private path(resourceType: TagResourceType, recordId: number): string {
    return `/api/v1/${resourceType}/${recordId}/tags`;
  }
}
