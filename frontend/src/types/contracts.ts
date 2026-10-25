/* Generated from backend Pydantic contracts. Do not edit. */

export type Id = string;
export type Headline = string;
export type Summary = string;
/**
 * @minItems 1
 */
export type TopicIds = [string, ...string[]];
/**
 * @minItems 1
 */
export type SourceIds = [string, ...string[]];
/**
 * @minItems 1
 */
export type Sources = [SourceReference, ...SourceReference[]];
export type SourceId = string;
export type Title = string;
export type Url = string;
export type Locator = string;
export type PublishedAt = string;
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Mode = "latest" | "timeless";
export type ReadingTimeMinutes = number;
/**
 * @minItems 1
 */
export type Objectives = [string, ...string[]];
export type EnduringRelevance = string | null;
export type HistoricalCaveat = string | null;
export type Kind = "illustration" | "image";
export type Alt = string;
export type Url1 = string | null;
export type Credit = string | null;
export type SourceUrl = string | null;
export type DocumentId = string;
export type Provider = "manual" | "ollama" | "gemini" | "navigator";
export type Model = string | null;
export type GeneratedAt = string | null;
export type IsFixture = boolean;
export type Id1 = string;
export type Title1 = string;
/**
 * @minItems 1
 */
export type Authors = [string, ...string[]];
export type PublishedAt1 = string;
export type Publication = string;
export type OriginalUrl = string;
export type Visibility = "public" | "private";
export type SectionId = string;
export type Heading = string;
export type Text = string;
/**
 * @minItems 1
 */
export type SourceReferences = [string, ...string[]];
export type Sections = Section[];
export type Statement = string;
/**
 * @minItems 1
 */
export type SourceReferences1 = [string, ...string[]];
export type KeyFindings = Finding[];
export type Metric = string;
export type Value = number;
export type Unit = string;
export type Benchmark = string;
export type Baseline = string | null;
export type Context = string;
/**
 * @minItems 1
 */
export type SourceReferences2 = [string, ...string[]];
export type ImportantNumbers = ImportantNumber[];
export type Limitations = string[];
export type Level = "beginner" | "intermediate" | "advanced";
export type Tldr = string;
export type Problem = string;
export type Methodology = string;
export type Contributions = string[];
export type Term1 = string;
export type Definition = string;
export type Terminology = Term[];
export type DatasetsAndBenchmarks = string[];
export type Limitations1 = string[];
export type WhyItMatters = string;
export type RelatedConcepts = string[];
/**
 * @minItems 1
 */
export type SourceReferences3 = [string, ...string[]];
export type SummaryVariants = Summary1[];
/**
 * @minItems 1
 */
export type SourceReferences4 = [SourceReference, ...SourceReference[]];
/**
 * @maxItems 12
 */
export type Keywords =
  | []
  | [string]
  | [string, string]
  | [string, string, string]
  | [string, string, string, string]
  | [string, string, string, string, string]
  | [string, string, string, string, string, string]
  | [string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string, string, string, string]
  | [string, string, string, string, string, string, string, string, string, string, string, string];
export type DocumentId1 = string;
/**
 * @minItems 1
 * @maxItems 100
 */
export type Nodes = [Node, ...Node[]];
export type NodeId = string;
export type Label = string;
export type Description = string;
export type ConceptType = string;
/**
 * @minItems 1
 */
export type SourceReferences5 = [string, ...string[]];
export type EdgeId = string;
export type SourceNodeId = string;
export type TargetNodeId = string;
export type RelationshipType = string;
export type RelationshipExplanation = string;
/**
 * @minItems 1
 */
export type SourceReferences6 = [string, ...string[]];
/**
 * @maxItems 300
 */
export type Edges = Edge[];
/**
 * @minItems 1
 */
export type SourceReferences7 = [SourceReference, ...SourceReference[]];
export type DocumentId2 = string;
/**
 * @minItems 1
 */
export type Questions = [QuizQuestion, ...QuizQuestion[]];
export type Id2 = string;
export type Question = string;
/**
 * @minItems 4
 * @maxItems 4
 */
export type Options = [string, string, string, string];
export type CorrectAnswerIndex = number;
export type Explanation = string;
export type RelatedConceptIds = string[];
/**
 * @minItems 1
 */
export type SourceReferences8 = [string, ...string[]];
/**
 * @minItems 1
 */
export type SourceReferences9 = [SourceReference, ...SourceReference[]];
export type DocumentId3 = string;
/**
 * @minItems 1
 */
export type Cards = [Flashcard, ...Flashcard[]];
export type Id3 = string;
export type Question1 = string;
export type Answer = string;
export type Explanation1 = string | null;
export type RelatedConceptIds1 = string[];
/**
 * @minItems 1
 */
export type SourceReferences10 = [string, ...string[]];
/**
 * @minItems 1
 */
export type SourceReferences11 = [SourceReference, ...SourceReference[]];
export type JobId = string;
export type InputType = "topic" | "pdf" | "url" | "document";
export type InputReference = string;
export type State = "queued" | "running" | "succeeded" | "failed";
export type Stage = "queued" | "retrieval" | "extraction" | "generation" | "validation" | "complete" | "failed";
export type CreatedAt = string;
export type StartedAt = string | null;
export type CompletedAt = string | null;
export type Code = string;
export type Message = string;
export type ResultId = string | null;
export type Items = Post[];
export type Total = number;
export type Limit = number;
export type Offset = number;
export type NextOffset = number | null;
export type DataMode = "fixtures";
export type Status = "ok";
export type Service = "feedforward-api";
export type Version = string;
export type DataMode1 = "fixtures";
export type RequestId = string;
export type Query = string;
export type Items1 = Post[];
export type Total1 = number;
export type Limit1 = number;
export type Offset1 = number;
export type NextOffset1 = number | null;
export type Topic = string;
export type Level1 = "beginner" | "intermediate" | "advanced";
export type DocumentId4 = string;
export type Question2 = string;
export type SelectedNodeId = string | null;
export type Level2 = "beginner" | "intermediate" | "advanced";
export type Answer1 = string;
export type SourceReferences12 = SourceReference[];
export type EvidenceStatus = "supported" | "partial" | "insufficient";
export type DocumentId5 = string;
export type Id4 = string;
export type Title2 = string;
export type Url2 = string;
export type Kind1 = "paper" | "article" | "video";
export type Source = string;
export type Items2 = RelatedResource[];
export type CollectedAt = string;
export type WindowStartedAt = string;
export type SourcesFetched = number;
export type ProcessingJobs = number;
export type JobSuccessRate = number | null;
export type FailedJobs = number;
export type AverageGenerationMs = number | null;
export type AverageFeedLatencyMs = number | null;
export type ValidationFailures = number;
export type ApiErrors = number;
export type DocumentsProcessed = number;
export type ModelUsage = {
  [k: string]: number;
} | null;
export type Company = string;
export type ContentUrl = string;
export type Category = string;
export type Status1 = "candidate_unverified" | "verified_rss";
export type Items3 = PrioritySource[];
export type Total2 = number;
export type Title3 = string;
export type Summary2 = string;
export type Url3 = string;
export type ImageUrl = string | null;
export type PublishedAt2 = string | null;
export type Company1 = string;
export type Category1 = string;
export type Provenance = "official_rss";
export type Items4 = SourcePreview[];
export type SourcesChecked = string[];
export type SourcesUnavailable = string[];
export type DataMode2 = "live_rss";

export interface Contracts {
  Post: Post;
  Document: Document;
  Graph: Graph;
  Quiz: Quiz;
  Flashcards: Flashcards;
  Job: Job;
  FeedResponse: FeedResponse;
  HealthResponse: HealthResponse;
  ErrorResponse: ErrorResponse;
  SearchResponse: SearchResponse;
  GenerateRequest: GenerateRequest;
  ChatRequest: ChatRequest;
  ChatResponse: ChatResponse;
  RelatedResponse: RelatedResponse;
  MetricsResponse: MetricsResponse;
  SourceCatalogResponse: SourceCatalogResponse;
  SourcePreviewResponse: SourcePreviewResponse;
}
export interface Post {
  id: Id;
  headline: Headline;
  summary: Summary;
  topic_ids: TopicIds;
  source_ids: SourceIds;
  sources: Sources;
  published_at: PublishedAt;
  difficulty: Difficulty;
  mode: Mode;
  reading_time_minutes: ReadingTimeMinutes;
  learning_content: LearningContent;
  visual: Visual;
  document_id: DocumentId;
  generation: GenerationMetadata;
}
export interface SourceReference {
  source_id: SourceId;
  title: Title;
  url: Url;
  locator: Locator;
}
export interface LearningContent {
  objectives: Objectives;
  enduring_relevance: EnduringRelevance;
  historical_caveat: HistoricalCaveat;
}
export interface Visual {
  kind: Kind;
  alt: Alt;
  url: Url1;
  credit?: Credit;
  source_url?: SourceUrl;
}
export interface GenerationMetadata {
  provider: Provider;
  model: Model;
  generated_at: GeneratedAt;
  is_fixture: IsFixture;
}
export interface Document {
  id: Id1;
  title: Title1;
  authors: Authors;
  published_at: PublishedAt1;
  publication: Publication;
  original_url: OriginalUrl;
  visibility: Visibility;
  sections: Sections;
  key_findings: KeyFindings;
  important_numbers: ImportantNumbers;
  limitations: Limitations;
  summary_variants: SummaryVariants;
  source_references: SourceReferences4;
  generation: GenerationMetadata;
  keywords?: Keywords;
}
export interface Section {
  section_id: SectionId;
  heading: Heading;
  text: Text;
  source_references: SourceReferences;
}
export interface Finding {
  statement: Statement;
  source_references: SourceReferences1;
}
export interface ImportantNumber {
  metric: Metric;
  value: Value;
  unit: Unit;
  benchmark: Benchmark;
  baseline: Baseline;
  context: Context;
  source_references: SourceReferences2;
}
export interface Summary1 {
  level: Level;
  tldr: Tldr;
  problem: Problem;
  methodology: Methodology;
  contributions: Contributions;
  terminology: Terminology;
  datasets_and_benchmarks: DatasetsAndBenchmarks;
  limitations: Limitations1;
  why_it_matters: WhyItMatters;
  related_concepts: RelatedConcepts;
  source_references: SourceReferences3;
}
export interface Term {
  term: Term1;
  definition: Definition;
}
export interface Graph {
  document_id: DocumentId1;
  nodes: Nodes;
  edges: Edges;
  source_references: SourceReferences7;
  generation: GenerationMetadata;
}
export interface Node {
  node_id: NodeId;
  label: Label;
  description: Description;
  concept_type: ConceptType;
  source_references: SourceReferences5;
}
export interface Edge {
  edge_id: EdgeId;
  source_node_id: SourceNodeId;
  target_node_id: TargetNodeId;
  relationship_type: RelationshipType;
  relationship_explanation: RelationshipExplanation;
  source_references: SourceReferences6;
}
export interface Quiz {
  document_id: DocumentId2;
  questions: Questions;
  source_references: SourceReferences9;
  generation: GenerationMetadata;
}
export interface QuizQuestion {
  id: Id2;
  question: Question;
  options: Options;
  correct_answer_index: CorrectAnswerIndex;
  explanation: Explanation;
  related_concept_ids: RelatedConceptIds;
  source_references: SourceReferences8;
}
export interface Flashcards {
  document_id: DocumentId3;
  cards: Cards;
  source_references: SourceReferences11;
  generation: GenerationMetadata;
}
export interface Flashcard {
  id: Id3;
  question: Question1;
  answer: Answer;
  explanation: Explanation1;
  related_concept_ids: RelatedConceptIds1;
  source_references: SourceReferences10;
}
export interface Job {
  job_id: JobId;
  input_type: InputType;
  input_reference: InputReference;
  state: State;
  stage: Stage;
  created_at: CreatedAt;
  started_at: StartedAt;
  completed_at: CompletedAt;
  error: ErrorDetail | null;
  result_id: ResultId;
}
export interface ErrorDetail {
  code: Code;
  message: Message;
}
export interface FeedResponse {
  items: Items;
  total: Total;
  limit: Limit;
  offset: Offset;
  next_offset: NextOffset;
  data_mode: DataMode;
}
export interface HealthResponse {
  status: Status;
  service: Service;
  version: Version;
  data_mode: DataMode1;
}
export interface ErrorResponse {
  error: ErrorDetail;
  request_id: RequestId;
}
export interface SearchResponse {
  query: Query;
  items: Items1;
  total: Total1;
  limit: Limit1;
  offset: Offset1;
  next_offset: NextOffset1;
}
export interface GenerateRequest {
  topic: Topic;
  level?: Level1;
}
export interface ChatRequest {
  document_id: DocumentId4;
  question: Question2;
  selected_node_id?: SelectedNodeId;
  level?: Level2;
}
export interface ChatResponse {
  answer: Answer1;
  source_references: SourceReferences12;
  evidence_status: EvidenceStatus;
  generation: GenerationMetadata;
}
export interface RelatedResponse {
  document_id: DocumentId5;
  items: Items2;
}
export interface RelatedResource {
  id: Id4;
  title: Title2;
  url: Url2;
  kind: Kind1;
  source: Source;
}
export interface MetricsResponse {
  collected_at: CollectedAt;
  window_started_at: WindowStartedAt;
  sources_fetched: SourcesFetched;
  processing_jobs: ProcessingJobs;
  job_success_rate: JobSuccessRate;
  failed_jobs: FailedJobs;
  average_generation_ms: AverageGenerationMs;
  average_feed_latency_ms: AverageFeedLatencyMs;
  validation_failures: ValidationFailures;
  api_errors: ApiErrors;
  documents_processed: DocumentsProcessed;
  model_usage: ModelUsage;
}
export interface SourceCatalogResponse {
  items: Items3;
  total: Total2;
}
export interface PrioritySource {
  company: Company;
  content_url: ContentUrl;
  category: Category;
  status: Status1;
}
export interface SourcePreviewResponse {
  items: Items4;
  sources_checked: SourcesChecked;
  sources_unavailable: SourcesUnavailable;
  data_mode: DataMode2;
}
export interface SourcePreview {
  title: Title3;
  summary: Summary2;
  url: Url3;
  image_url?: ImageUrl;
  published_at?: PublishedAt2;
  company: Company1;
  category: Category1;
  provenance: Provenance;
}
