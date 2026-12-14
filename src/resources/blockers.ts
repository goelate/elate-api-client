import { PaginatedCrudResource, paginationQuery } from "./base";
import type { ElateRequestExecutor } from "../request";
import type {
  BlockerCollectionResponse,
  BlockerCreateRequest,
  BlockerResponse,
  BlockerUpdateRequest,
  PaginationParams,
} from "../types";

/** List blockers with optional objective and tactic filters. Both may be combined. */
export interface ListBlockersParams extends PaginationParams {
  /** Objective ID. Includes blockers linked to its tactics. */
  objectiveId?: number;
  /** Tactic ID. Includes only blockers linked to this tactic. */
  tacticId?: number;
}

/** Blockers in the authenticated organization. */
export class BlockersResource extends PaginatedCrudResource<
  BlockerCollectionResponse,
  BlockerResponse,
  BlockerCreateRequest,
  BlockerUpdateRequest,
  ListBlockersParams
> {
  constructor(request: ElateRequestExecutor) {
    super(request, "/api/v1/blockers");
  }

  list(params: ListBlockersParams): Promise<BlockerCollectionResponse> {
    return this.request<BlockerCollectionResponse>({
      method: "GET",
      path: this.path,
      query: {
        ...paginationQuery(params),
        "filter[objective_id]": params.objectiveId,
        "filter[tactic_id]": params.tacticId,
      },
    });
  }
}
