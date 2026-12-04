import { listPaginated } from "./base";
import type { ElateRequestExecutor } from "../request";
import type {
  EntityDeleteResponse,
  ObjectiveMetricCollectionResponse,
  ObjectiveMetricCreateRequest,
  ObjectiveMetricResponse,
  PaginationParams,
} from "../types";

/** Metrics attached to an objective. */
export class ObjectiveMetricsResource {
  constructor(private readonly request: ElateRequestExecutor) {}

  list(
    objectiveId: number,
    params: PaginationParams,
  ): Promise<ObjectiveMetricCollectionResponse> {
    return listPaginated<ObjectiveMetricCollectionResponse>(
      this.request,
      this.path(objectiveId),
      params,
    );
  }

  /** Attaches a metric or returns the existing objective metric. */
  create(
    objectiveId: number,
    metricId: number,
  ): Promise<ObjectiveMetricResponse> {
    const body: ObjectiveMetricCreateRequest = {
      objective_metric: { metric_id: metricId },
    };
    return this.request({
      method: "POST",
      path: this.path(objectiveId),
      body,
    });
  }

  /** Detaches the metric from the objective while preserving the metric and its data. */
  delete(objectiveId: number, metricId: number): Promise<EntityDeleteResponse> {
    return this.request({
      method: "DELETE",
      path: `${this.path(objectiveId)}/${metricId}`,
    });
  }

  private path(objectiveId: number): string {
    return `/api/v1/objectives/${objectiveId}/objective_metrics`;
  }
}
