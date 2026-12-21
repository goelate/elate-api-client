import { createDateRangeResource } from "./base";
import type {
  ObjectiveCollectionResponse,
  ObjectiveCreateRequest,
  ObjectiveResponse,
  ObjectiveUpdateRequest,
  ListFilterParams,
} from "../types";

/** Objectives endpoints. List requests require a date range and pagination. */
export const ObjectivesResource = createDateRangeResource<
  ObjectiveCollectionResponse,
  ObjectiveResponse,
  ObjectiveCreateRequest,
  ObjectiveUpdateRequest,
  ListFilterParams<"listObjectives">
>("/api/v1/objectives");

export type ObjectivesResource = InstanceType<typeof ObjectivesResource>;
