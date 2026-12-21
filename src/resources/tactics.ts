import { createDateRangeResource } from "./base";
import type {
  TacticCollectionResponse,
  TacticCreateRequest,
  TacticResponse,
  TacticUpdateRequest,
  ListFilterParams,
} from "../types";

/** Tactics endpoints. List requests require a date range and pagination. */
export const TacticsResource = createDateRangeResource<
  TacticCollectionResponse,
  TacticResponse,
  TacticCreateRequest,
  TacticUpdateRequest,
  ListFilterParams<"listTactics">
>("/api/v1/tactics");

export type TacticsResource = InstanceType<typeof TacticsResource>;
