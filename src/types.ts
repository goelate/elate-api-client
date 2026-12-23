import type { components, operations } from "./generated/schema";
import type { ElateRequestConfig } from "./request";

/** Options accepted by `new ElateClient(...)`. */
export type ElateClientOptions = ElateRequestConfig;

/** Pagination fields exposed by SDK methods before conversion to bracketed API params. */
export interface PaginationParams {
  /** Zero-based page number. */
  page: number;
  /** Number of records per page. The API currently allows up to 500. */
  limit: number;
}

/** Date range and pagination fields used by timeline-backed resources. */
export interface DateRangePaginationParams extends PaginationParams {
  /** Inclusive start date in `YYYY-MM-DD` format. */
  start: string;
  /** Inclusive end date in `YYYY-MM-DD` format. */
  end: string;
}

/** Sort fields exposed by resources that support API sorting. */
export interface SortParams {
  sortField?: string;
  sortDirection?: "asc" | "desc";
}

type ListQuery<Operation extends keyof operations> =
  operations[Operation]["parameters"]["query"];

/** Generated API filter query fields for a list operation. */
export type ListFilterParams<Operation extends keyof operations> = Partial<{
  [
    Key in keyof ListQuery<Operation> as Key extends `filter[${string}`
      ? Key
      : never
  ]: ListQuery<Operation>[Key];
}>;

/** Generated model and payload aliases exported as stable package types. */
export type Owner = components["schemas"]["Owner"];
export type OwnerCreateRequest = components["schemas"]["OwnerCreateRequest"];
export type OwnerResponse = components["schemas"]["OwnerResponse"];
export type OwnerCollectionResponse =
  components["schemas"]["OwnerCollectionResponse"];

export type Tag = components["schemas"]["Tag"];
export type TagCreateRequest = components["schemas"]["TagCreateRequest"];
export type TagUpdateRequest = components["schemas"]["TagUpdateRequest"];
export type TagAttachRequest = components["schemas"]["TagAttachRequest"];
export type TagResponse = components["schemas"]["TagResponse"];
export type TagCollectionResponse =
  components["schemas"]["TagCollectionResponse"];

export type ObjectiveMetric = components["schemas"]["ObjectiveMetric"];
export type ObjectiveMetricCreateRequest =
  components["schemas"]["ObjectiveMetricCreateRequest"];
export type ObjectiveMetricResponse =
  components["schemas"]["ObjectiveMetricResponse"];
export type ObjectiveMetricCollectionResponse =
  components["schemas"]["ObjectiveMetricCollectionResponse"];

export type ObjectiveRelationship =
  components["schemas"]["ObjectiveRelationship"];
export type ObjectiveRelationshipCreateRequest =
  components["schemas"]["ObjectiveRelationshipCreateRequest"];
export type ObjectiveRelationshipResponse =
  components["schemas"]["ObjectiveRelationshipResponse"];
export type ObjectiveRelationshipCollectionResponse =
  components["schemas"]["ObjectiveRelationshipCollectionResponse"];

export type Objective = components["schemas"]["Objective"];
export type ObjectiveCreateRequest =
  components["schemas"]["ObjectiveCreateRequest"];
export type ObjectiveUpdateRequest =
  components["schemas"]["ObjectiveUpdateRequest"];
export type ObjectiveResponse = components["schemas"]["ObjectiveResponse"];
export type ObjectiveCollectionResponse =
  components["schemas"]["ObjectiveCollectionResponse"];
export type Resolution = components["schemas"]["Resolution"];
export type ResolutionRecord = components["schemas"]["ResolutionRecord"];
type ResolutionCreateAttributes = Omit<
  components["schemas"]["ResolutionCreateAttributes"],
  "objective_id" | "tactic_id"
>;
export type ResolutionCreateRequest = {
  resolution: ResolutionCreateAttributes &
    (
      | { objective_id: number; tactic_id?: never }
      | { objective_id?: never; tactic_id: number }
    );
};
export type ResolutionUpdateRequest =
  components["schemas"]["ResolutionUpdateRequest"];
export type ResolutionResponse = components["schemas"]["ResolutionResponse"];
export type ResolutionCollectionResponse =
  components["schemas"]["ResolutionCollectionResponse"];

export type Metric = components["schemas"]["Metric"];
export type MetricCreateRequest = components["schemas"]["MetricCreateRequest"];
export type MetricUpdateRequest = components["schemas"]["MetricUpdateRequest"];
export type MetricResponse = components["schemas"]["MetricResponse"];
export type MetricCollectionResponse =
  components["schemas"]["MetricCollectionResponse"];

export type Goal = components["schemas"]["Goal"];
export type GoalCreateRequest = components["schemas"]["GoalCreateRequest"];
export type GoalUpdateRequest = components["schemas"]["GoalUpdateRequest"];
export type GoalResponse = components["schemas"]["GoalResponse"];
export type GoalCollectionResponse =
  components["schemas"]["GoalCollectionResponse"];

export type Comment = components["schemas"]["Comment"];
export type CommentCreateRequest =
  components["schemas"]["CommentCreateRequest"];
export type CommentUpdateRequest =
  components["schemas"]["CommentUpdateRequest"];
export type CommentResponse = components["schemas"]["CommentResponse"];
export type CommentCollectionResponse =
  components["schemas"]["CommentCollectionResponse"];

export type Checkpoint = components["schemas"]["Checkpoint"];
export type CheckpointCreateRequest =
  components["schemas"]["CheckpointCreateRequest"];
export type CheckpointUpdateRequest =
  components["schemas"]["CheckpointUpdateRequest"];
export type CheckpointResponse = components["schemas"]["CheckpointResponse"];
export type CheckpointCollectionResponse =
  components["schemas"]["CheckpointCollectionResponse"];

export type Theme = components["schemas"]["Theme"];
export type ThemeCreateRequest = components["schemas"]["ThemeCreateRequest"];
export type ThemeUpdateRequest = components["schemas"]["ThemeUpdateRequest"];
export type ThemeResponse = components["schemas"]["ThemeResponse"];
export type ThemeCollectionResponse =
  components["schemas"]["ThemeCollectionResponse"];

export type Tactic = components["schemas"]["Tactic"];
export type TacticCreateRequest = components["schemas"]["TacticCreateRequest"];
export type TacticUpdateRequest = components["schemas"]["TacticUpdateRequest"];
export type TacticResponse = components["schemas"]["TacticResponse"];
export type TacticCollectionResponse =
  components["schemas"]["TacticCollectionResponse"];

export type Blocker = components["schemas"]["Blocker"];
export type BlockerCreateRequest =
  components["schemas"]["BlockerCreateRequest"];
export type BlockerUpdateRequest =
  components["schemas"]["BlockerUpdateRequest"];
export type BlockerResponse = components["schemas"]["BlockerResponse"];
export type BlockerCollectionResponse =
  components["schemas"]["BlockerCollectionResponse"];

export type Step = components["schemas"]["Step"];
export type StepCreateRequest = components["schemas"]["StepCreateRequest"];
export type StepUpdateRequest = components["schemas"]["StepUpdateRequest"];
export type StepResponse = components["schemas"]["StepResponse"];
export type StepCollectionResponse =
  components["schemas"]["StepCollectionResponse"];

export type Group = components["schemas"]["Group"];
export type GroupCreateRequest = components["schemas"]["GroupCreateRequest"];
export type GroupUpdateRequest = components["schemas"]["GroupUpdateRequest"];
export type GroupResponse = components["schemas"]["GroupResponse"];
export type GroupCollectionResponse =
  components["schemas"]["GroupCollectionResponse"];

export type SavedView = components["schemas"]["SavedView"];
export type SavedViewCreateRequest =
  components["schemas"]["SavedViewCreateRequest"];
export type SavedViewUpdateRequest =
  components["schemas"]["SavedViewUpdateRequest"];
export type SavedViewResponse = components["schemas"]["SavedViewResponse"];
export type SavedViewCollectionResponse =
  components["schemas"]["SavedViewCollectionResponse"];

export type User = components["schemas"]["User"];
export type UserCreateRequest = components["schemas"]["UserCreateRequest"];
export type UserUpdateRequest = components["schemas"]["UserUpdateRequest"];
export type UserResponse = components["schemas"]["UserResponse"];
export type UserCollectionResponse =
  components["schemas"]["UserCollectionResponse"];

export type EntityDeleteResponse =
  components["schemas"]["EntityDeleteResponse"];
export type PaginationMetadata = components["schemas"]["PaginationMetadata"];
export type ErrorUnauthorized = components["schemas"]["ErrorUnauthorized"];
export type ErrorMessage = components["schemas"]["ErrorMessage"];
export type ValidationErrors = components["schemas"]["ValidationErrors"];
export type ValidationErrorEnvelope =
  components["schemas"]["ValidationErrorEnvelope"];
export type ErrorResponse = components["schemas"]["ErrorResponse"];
