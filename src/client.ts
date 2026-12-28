import { BlockersResource } from "./resources/blockers";
import { CheckpointsResource } from "./resources/checkpoints";
import { CommentsResource } from "./resources/comments";
import { EntityTagsResource } from "./resources/entity-tags";
import { GoalsResource } from "./resources/goals";
import { GroupsResource } from "./resources/groups";
import { MetricsResource } from "./resources/metrics";
import { ObjectiveMetricsResource } from "./resources/objective-metrics";
import { ObjectiveRelationshipsResource } from "./resources/objective-relationships";
import { ObjectivesResource } from "./resources/objectives";
import { OwnersResource } from "./resources/owners";
import { ReportsResource } from "./resources/reports";
import { ResolutionsResource } from "./resources/resolutions";
import { SavedViewsResource } from "./resources/saved-views";
import { StepsResource } from "./resources/steps";
import { TacticsResource } from "./resources/tactics";
import { TagsResource } from "./resources/tags";
import { ThemesResource } from "./resources/themes";
import { UsersResource } from "./resources/users";
import { ElateRequestClient } from "./request";
import type { ElateClientOptions } from "./types";

/**
 * Public entry point for calling the Elate API.
 *
 * Instantiate this class once with an API key, then use the resource groups to
 * call endpoints with typed request and response payloads.
 */
export class ElateClient {
  /** Objectives API methods. */
  readonly objectives: ObjectivesResource;
  /** Metrics attached to objectives. */
  readonly objectiveMetrics: ObjectiveMetricsResource;
  /** Relationships attached to objectives. */
  readonly objectiveRelationships: ObjectiveRelationshipsResource;
  /** Owner relationship API methods for objectives, metrics, and tactics. */
  readonly owners: OwnersResource;
  /** Organization tag API methods. */
  readonly tags: TagsResource;
  /** Tag relationships for objectives, metrics, and tactics. */
  readonly entityTags: EntityTagsResource;
  /** Metrics API methods. */
  readonly metrics: MetricsResource;
  /** Goals API methods. */
  readonly goals: GoalsResource;
  /** Comments API methods. */
  readonly comments: CommentsResource;
  /** Checkpoints API methods. */
  readonly checkpoints: CheckpointsResource;
  /** Themes API methods. */
  readonly themes: ThemesResource;
  /** Tactics API methods. */
  readonly tactics: TacticsResource;
  /** Blockers API methods. */
  readonly blockers: BlockersResource;
  /** Steps API methods. */
  readonly steps: StepsResource;
  /** Groups API methods. */
  readonly groups: GroupsResource;
  /** Saved views API methods. */
  readonly savedViews: SavedViewsResource;
  /** Users API methods. */
  readonly users: UsersResource;
  /** Report export API methods. */
  readonly reports: ReportsResource;
  /** Resolutions API methods. */
  readonly resolutions: ResolutionsResource;

  private readonly requestClient: ElateRequestClient;

  /**
   * Create a new ElateClient instance with the given configuration.
   *
   * @param options - Configuration options for the client
   * @param options.baseUrl - The HTTPS base URL of the Elate API
   * @param options.apiKey - The API key for authentication (required)
   * @param options.timeoutMs - Request timeout in milliseconds (default: 30000)
   * @param options.maxRetries - Maximum number of GET retry attempts (default: 2)
   * @param options.retryDelayMs - Base delay between retries in milliseconds (default: 100)
   */
  constructor(options: ElateClientOptions) {
    this.requestClient = new ElateRequestClient(options);
    // Bind once so resources can stay small and dependency-free.
    const request = this.requestClient.request.bind(this.requestClient);

    this.objectives = new ObjectivesResource(request);
    this.objectiveMetrics = new ObjectiveMetricsResource(request);
    this.objectiveRelationships = new ObjectiveRelationshipsResource(request);
    this.owners = new OwnersResource(request);
    this.tags = new TagsResource(request);
    this.entityTags = new EntityTagsResource(request);
    this.metrics = new MetricsResource(request);
    this.goals = new GoalsResource(request);
    this.comments = new CommentsResource(request);
    this.checkpoints = new CheckpointsResource(request);
    this.themes = new ThemesResource(request);
    this.tactics = new TacticsResource(request);
    this.blockers = new BlockersResource(request);
    this.steps = new StepsResource(request);
    this.groups = new GroupsResource(request);
    this.savedViews = new SavedViewsResource(request);
    this.users = new UsersResource(request);
    this.reports = new ReportsResource(request);
    this.resolutions = new ResolutionsResource(request);
  }
}
