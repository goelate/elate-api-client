import { createDateRangeResource } from "./base";
import type {
  MetricCollectionResponse,
  MetricCreateRequest,
  MetricResponse,
  MetricUpdateRequest,
  ListFilterParams,
} from "../types";

/** Metrics endpoints. List requests require a date range and pagination. */
export const MetricsResource = createDateRangeResource<
  MetricCollectionResponse,
  MetricResponse,
  MetricCreateRequest,
  MetricUpdateRequest,
  ListFilterParams<"listMetrics">
>("/api/v1/metrics");

export type MetricsResource = InstanceType<typeof MetricsResource>;
