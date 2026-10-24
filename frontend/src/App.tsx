import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Sprout,
  RefreshCw,
} from "lucide-react";
import { fetchFeed } from "./services/api";
import type { FeedResponse } from "./types/contracts";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; feed: FeedResponse };
export default function App() {
  const [mode, setMode] = useState<"latest" | "timeless">("latest");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchFeed(mode, controller.signal)
      .then((feed) => {
        if (!controller.signal.aborted) setState({ status: "ready", feed });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [mode, attempt]);
  function selectMode(next: "latest" | "timeless") {
    if (next !== mode) {
      setState({ status: "loading" });
      setMode(next);
    }
  }
  return (
    <div className="shell">
      <header>
        <a className="brand" href="/" aria-label="FeedForward home">
          <span className="brand-icon">
            <Sprout size={24} />
          </span>
          feedforward<span className="brand-dot">.</span>
        </a>
        <span className="phase">M0 / FOUNDATION</span>
      </header>
      <main>
        <section className="intro">
          <p className="eyebrow">A LITTLE CURIOSITY GOES A LONG WAY</p>
          <h1>
            Less noise.
            <br />
            More <span>understanding.</span>
          </h1>
          <p className="intro-copy">
            Discover. Understand. Remember.
            <br />A starting point for your next big idea.
          </p>
          <div className="journey">
            <span>Discover</span>
            <ArrowRight size={16} />
            <span>Understand</span>
            <ArrowRight size={16} />
            <span>Remember</span>
          </div>
        </section>
        <section aria-labelledby="feed-title" className="feed-section">
          <div className="feed-heading">
            <h2 id="feed-title">
              The curiosity feed <span>↗</span>
            </h2>
            <div className="switcher" aria-label="Feed mode">
              <button
                aria-pressed={mode === "latest"}
                onClick={() => selectMode("latest")}
              >
                Latest
              </button>
              <button
                aria-pressed={mode === "timeless"}
                onClick={() => selectMode("timeless")}
              >
                Timeless
              </button>
            </div>
          </div>
          <p className="fixture-note">
            Foundation preview · Manually curated historical samples, not a live
            news feed.
          </p>
          <div aria-live="polite" aria-busy={state.status === "loading"}>
            {state.status === "loading" && (
              <div className="notice">
                <RefreshCw size={20} /> Loading educational content…
              </div>
            )}
            {state.status === "error" && (
              <div className="notice error">
                <div>
                  <strong>The feed couldn’t connect.</strong>
                  <p>
                    Check that the API is running on port 8000, then try again.
                  </p>
                </div>
                <button
                  className="retry"
                  onClick={() => setAttempt((v) => v + 1)}
                >
                  Try again
                </button>
              </div>
            )}
            {state.status === "ready" && state.feed.items.length === 0 && (
              <p className="notice">No sample content in this feed yet.</p>
            )}
            {state.status === "ready" &&
              state.feed.items.map((post) => (
                <article className="post" key={post.id}>
                  <div
                    className={`post-visual ${post.mode}`}
                    role="img"
                    aria-label={post.visual.alt}
                  >
                    <div className="visual-label">
                      {post.mode === "latest"
                        ? "IDEAS IN MOTION"
                        : "BUILT TO LAST"}
                    </div>
                    <div className="orb orb-one" />
                    <div className="orb orb-two" />
                    <div className="orb orb-three" />
                    <span className="visual-symbol">
                      {post.mode === "latest" ? "✳" : "↔"}
                    </span>
                    <span className="visual-footer">
                      THE LEARNING COLLECTION / 01
                    </span>
                  </div>
                  <div className="post-content">
                    <div className="tags">
                      {post.topic_ids.map((topic) => (
                        <span key={topic}>{topic.replaceAll("-", " ")}</span>
                      ))}
                    </div>
                    <h3>{post.headline}</h3>
                    <p className="summary">{post.summary}</p>
                    <div className="metadata">
                      <span>{post.difficulty}</span>
                      <span>·</span>
                      <span>{post.reading_time_minutes} min read</span>
                      <span>·</span>
                      <time dateTime={post.published_at}>
                        {new Intl.DateTimeFormat("en-US", {
                          dateStyle: "medium",
                          timeZone: "UTC",
                        }).format(new Date(post.published_at))}
                      </time>
                    </div>
                    {post.learning_content.historical_caveat && (
                      <p className="caveat">
                        {post.learning_content.historical_caveat}
                      </p>
                    )}
                    <a
                      className="source-link"
                      href={post.sources[0].url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read original source <ArrowUpRight size={18} />
                    </a>
                  </div>
                </article>
              ))}
          </div>
        </section>
        <aside className="foundation">
          <BookOpen size={22} />
          <div>
            <strong>A foundation for deeper learning.</strong>
            <p>
              Paper readers, concept maps, AI questions, and revision tools are
              planned for the next milestones.
            </p>
          </div>
          <span className="status-pill">Seeded content</span>
        </aside>
      </main>
      <footer>
        <span>FeedForward · DevFest 2026</span>
        <span>Built for curious minds.</span>
      </footer>
    </div>
  );
}
