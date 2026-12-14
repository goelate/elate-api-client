import { PaginatedCrudResource, paginationQuery } from "./base";
import type { ElateRequestExecutor } from "../request";
import type {
  PaginationParams,
  StepCollectionResponse,
  StepCreateRequest,
  StepResponse,
  StepUpdateRequest,
} from "../types";

/** List steps with optional objective and tactic filters. Both may be combined. */
export interface ListStepsParams extends PaginationParams {
  /** Objective ID. Includes steps linked to its tactics. */
  objectiveId?: number;
  /** Tactic ID. Includes only steps linked to this tactic. */
  tacticId?: number;
}

/** Steps in the authenticated organization. */
export class StepsResource extends PaginatedCrudResource<
  StepCollectionResponse,
  StepResponse,
  StepCreateRequest,
  StepUpdateRequest,
  ListStepsParams
> {
  constructor(request: ElateRequestExecutor) {
    super(request, "/api/v1/steps");
  }

  list(params: ListStepsParams): Promise<StepCollectionResponse> {
    return this.request<StepCollectionResponse>({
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
