"""Canonical v1 contracts. Export JSON Schema and TypeScript; do not hand-edit exports."""
from datetime import date, datetime
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, model_validator

Identifier = Annotated[str, Field(pattern=r"^[a-z0-9][a-z0-9_-]{0,79}$")]
Text = Annotated[str, Field(min_length=1, max_length=20000)]
Level = Literal["beginner", "intermediate", "advanced"]
Mode = Literal["latest", "timeless"]

class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid")

class SourceReference(Contract):
    source_id: Identifier
    title: Text
    url: HttpUrl
    locator: Text

class GenerationMetadata(Contract):
    provider: Literal["manual", "ollama", "gemini", "navigator"]
    model: str | None
    generated_at: datetime | None
    is_fixture: bool
    @model_validator(mode="after")
    def provider_identity(self):
        if self.provider != "manual" and not self.model:
            raise ValueError("Generated output must name its model")
        return self

class Visual(Contract):
    kind: Literal["illustration", "image"]
    alt: Text
    url: HttpUrl | None
    credit: Text | None = None
    source_url: HttpUrl | None = None

class LearningContent(Contract):
    objectives: list[Text] = Field(min_length=1)
    enduring_relevance: Text | None
    historical_caveat: Text | None

class Post(Contract):
    id: Identifier
    headline: Text
    summary: Text
    topic_ids: list[Identifier] = Field(min_length=1)
    source_ids: list[Identifier] = Field(min_length=1)
    sources: list[SourceReference] = Field(min_length=1)
    published_at: date
    difficulty: Level
    mode: Mode
    reading_time_minutes: int = Field(ge=1, le=240)
    learning_content: LearningContent
    visual: Visual
    document_id: Identifier
    generation: GenerationMetadata
    @model_validator(mode="after")
    def validate_sources(self):
        check_references(self.sources, self.source_ids)
        if self.mode == "timeless" and not self.learning_content.enduring_relevance:
            raise ValueError("Timeless posts require an educational relevance rationale")
        return self

class Section(Contract):
    section_id: Identifier
    heading: Text
    text: Text
    source_references: list[Identifier] = Field(min_length=1)

class Finding(Contract):
    statement: Text
    source_references: list[Identifier] = Field(min_length=1)

class ImportantNumber(Contract):
    metric: Text
    value: float
    unit: Text
    benchmark: Text
    baseline: Text | None
    context: Text
    source_references: list[Identifier] = Field(min_length=1)

class Term(Contract):
    term: Text
    definition: Text

class Summary(Contract):
    level: Level
    tldr: Text
    problem: Text
    methodology: Text
    contributions: list[Text]
    terminology: list[Term]
    datasets_and_benchmarks: list[Text]
    limitations: list[Text]
    why_it_matters: Text
    related_concepts: list[Identifier]
    source_references: list[Identifier] = Field(min_length=1)

class Document(Contract):
    id: Identifier
    title: Text
    authors: list[Text] = Field(min_length=1)
    published_at: date
    publication: Text
    original_url: HttpUrl
    visibility: Literal["public", "private"]
    sections: list[Section]
    key_findings: list[Finding]
    important_numbers: list[ImportantNumber]
    limitations: list[Text]
    summary_variants: list[Summary]
    source_references: list[SourceReference] = Field(min_length=1)
    generation: GenerationMetadata
    keywords: list[Annotated[str, Field(min_length=2, max_length=60)]] = Field(default_factory=list, max_length=12)
    @model_validator(mode="after")
    def references(self):
        refs = [ref for part in [*self.sections, *self.key_findings, *self.important_numbers, *self.summary_variants] for ref in part.source_references]
        check_references(self.source_references, refs)
        levels = [s.level for s in self.summary_variants]
        if len(levels) != len(set(levels)):
            raise ValueError("Summary levels must be unique")
        return self

class Node(Contract):
    node_id: Identifier
    label: Text
    description: Text
    concept_type: Text
    source_references: list[Identifier] = Field(min_length=1)

class Edge(Contract):
    edge_id: Identifier
    source_node_id: Identifier
    target_node_id: Identifier
    relationship_type: Text
    relationship_explanation: Text
    source_references: list[Identifier] = Field(min_length=1)

class Graph(Contract):
    document_id: Identifier
    nodes: list[Node] = Field(min_length=1, max_length=100)
    edges: list[Edge] = Field(max_length=300)
    source_references: list[SourceReference] = Field(min_length=1)
    generation: GenerationMetadata
    @model_validator(mode="after")
    def graph_integrity(self):
        ids = [n.node_id for n in self.nodes]
        edge_ids = [e.edge_id for e in self.edges]
        if len(ids) != len(set(ids)) or len(edge_ids) != len(set(edge_ids)):
            raise ValueError("Graph node and edge IDs must be unique")
        if any(e.source_node_id not in ids or e.target_node_id not in ids for e in self.edges):
            raise ValueError("Every edge must reference existing nodes")
        check_references(self.source_references, [r for part in [*self.nodes, *self.edges] for r in part.source_references])
        return self

class Flashcard(Contract):
    id: Identifier
    question: Text
    answer: Text
    explanation: Text | None
    related_concept_ids: list[Identifier]
    source_references: list[Identifier] = Field(min_length=1)

class Flashcards(Contract):
    document_id: Identifier
    cards: list[Flashcard] = Field(min_length=1)
    source_references: list[SourceReference] = Field(min_length=1)
    generation: GenerationMetadata
    @model_validator(mode="after")
    def references(self):
        check_references(self.source_references, [r for c in self.cards for r in c.source_references])
        if len({c.id for c in self.cards}) != len(self.cards):
            raise ValueError("Flashcard IDs must be unique")
        return self

class QuizQuestion(Contract):
    id: Identifier
    question: Text
    options: list[Text] = Field(min_length=4, max_length=4)
    correct_answer_index: int = Field(ge=0, le=3)
    explanation: Text
    related_concept_ids: list[Identifier]
    source_references: list[Identifier] = Field(min_length=1)
    @model_validator(mode="after")
    def unique_options(self):
        if len({o.strip().casefold() for o in self.options}) != 4:
            raise ValueError("Quiz options must be distinct")
        return self

class Quiz(Contract):
    document_id: Identifier
    questions: list[QuizQuestion] = Field(min_length=1)
    source_references: list[SourceReference] = Field(min_length=1)
    generation: GenerationMetadata
    @model_validator(mode="after")
    def references(self):
        check_references(self.source_references, [r for q in self.questions for r in q.source_references])
        if len({q.id for q in self.questions}) != len(self.questions):
            raise ValueError("Question IDs must be unique")
        return self

class ErrorDetail(Contract):
    code: Text
    message: Text

class ErrorResponse(Contract):
    error: ErrorDetail
    request_id: str

class Job(Contract):
    job_id: Identifier
    input_type: Literal["topic", "pdf", "url", "document"]
    input_reference: Text
    state: Literal["queued", "running", "succeeded", "failed"]
    stage: Literal["queued", "retrieval", "extraction", "generation", "validation", "complete", "failed"]
    created_at: datetime
    started_at: datetime | None
    completed_at: datetime | None
    error: ErrorDetail | None
    result_id: Identifier | None
    @model_validator(mode="after")
    def lifecycle(self):
        if self.state == "queued":
            valid = self.stage == "queued" and not any([self.started_at, self.completed_at, self.error, self.result_id])
        elif self.state == "running":
            valid = self.started_at is not None and self.stage not in ["queued", "complete", "failed"] and not any([self.completed_at, self.error, self.result_id])
        elif self.state == "succeeded":
            valid = self.stage == "complete" and self.started_at is not None and self.completed_at is not None and self.result_id is not None and self.error is None
        else:
            valid = self.stage == "failed" and self.completed_at is not None and self.error is not None and self.result_id is None
        if not valid:
            raise ValueError("Job state and lifecycle fields are inconsistent")
        timestamps = [t for t in [self.created_at, self.started_at, self.completed_at] if t is not None]
        if any(t.tzinfo is None for t in timestamps) or timestamps != sorted(timestamps):
            raise ValueError("Job timestamps must be timezone-aware and chronological")
        return self

class HealthResponse(Contract):
    status: Literal["ok"]
    service: Literal["feedforward-api"]
    version: str
    data_mode: Literal["fixtures"]

class FeedResponse(Contract):
    items: list[Post]
    total: int = Field(ge=0)
    limit: int = Field(ge=1, le=50)
    offset: int = Field(ge=0)
    next_offset: int | None = Field(ge=0)
    data_mode: Literal["fixtures"]

class PrioritySource(Contract):
    company: Text
    content_url: HttpUrl
    category: Text
    status: Literal["candidate_unverified", "verified_rss"]

class SourceCatalogResponse(Contract):
    items: list[PrioritySource]
    total: int = Field(ge=0)

class SourcePreview(Contract):
    title: Text
    summary: Text
    url: HttpUrl
    image_url: HttpUrl | None = None
    published_at: datetime | None = None
    company: Text
    category: Text
    provenance: Literal["official_rss"]

class SourcePreviewResponse(Contract):
    items: list[SourcePreview]
    sources_checked: list[Text]
    sources_unavailable: list[Text]
    data_mode: Literal["live_rss"]

class SearchResponse(Contract):
    query: Text
    items: list[Post]
    total: int = Field(ge=0)
    limit: int = Field(ge=1, le=50)
    offset: int = Field(ge=0)
    next_offset: int | None = Field(ge=0)

class GenerateRequest(Contract):
    topic: Annotated[str, Field(min_length=2, max_length=200)]
    level: Level = "beginner"

class ChatRequest(Contract):
    document_id: Identifier
    question: Annotated[str, Field(min_length=1, max_length=2000)]
    selected_node_id: Identifier | None = None
    level: Level = "beginner"

class ChatResponse(Contract):
    answer: Text
    source_references: list[SourceReference]
    evidence_status: Literal["supported", "partial", "insufficient"]
    generation: GenerationMetadata

class RelatedResource(Contract):
    id: Identifier
    title: Text
    url: HttpUrl
    kind: Literal["paper", "article", "video"]
    source: Text

class RelatedResponse(Contract):
    document_id: Identifier
    items: list[RelatedResource]

class MetricsResponse(Contract):
    collected_at: datetime
    window_started_at: datetime
    sources_fetched: int = Field(ge=0)
    processing_jobs: int = Field(ge=0)
    job_success_rate: float | None = Field(ge=0, le=1)
    failed_jobs: int = Field(ge=0)
    average_generation_ms: float | None = Field(ge=0)
    average_feed_latency_ms: float | None = Field(ge=0)
    validation_failures: int = Field(ge=0)
    api_errors: int = Field(ge=0)
    documents_processed: int = Field(ge=0)
    model_usage: dict[str, int] | None

def check_references(sources: list[SourceReference], references: list[str]):
    ids = [source.source_id for source in sources]
    if len(ids) != len(set(ids)) or not set(references).issubset(ids):
        raise ValueError("Source IDs must be unique and all references must resolve")
