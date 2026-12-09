import { createPaginatedResource } from "./base";
import type {
  TagCollectionResponse,
  TagCreateRequest,
  TagResponse,
  TagUpdateRequest,
} from "../types";

/** Tags in the authenticated organization. */
export const TagsResource = createPaginatedResource<
  TagCollectionResponse,
  TagResponse,
  TagCreateRequest,
  TagUpdateRequest
>("/api/v1/tags");

export type TagsResource = InstanceType<typeof TagsResource>;
