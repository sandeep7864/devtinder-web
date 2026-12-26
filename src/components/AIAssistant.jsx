import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "../UTILS/constants";

const AIAssistant = () => {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("rag");

  const requestRef = useRef(null);

  // Cancel pending requests when component unmounts
  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  const handleAsk = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    // Prevent duplicate requests and invalid questions
    if (
      requestRef.current ||
      trimmedQuestion.length < 3 ||
      trimmedQuestion.length > 300
    ) {
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // Select endpoint based on assistant mode
      const endpoint =
        mode === "mcp"
          ? "/ai/mcp"
          : mode === "agent"
            ? "/ai/agent"
            : mode === "tools"
              ? "/ai/tools"
              : "/ai/assistant";

      const response = await axios.post(
        BASE_URL + endpoint,
        {
          question: trimmedQuestion,
        },
        {
          withCredentials: true,
          signal: controller.signal,
        },
      );

      if (!controller.signal.aborted) {
        setResult(response.data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const data = err.response?.data;

        setError(
          typeof data === "string"
            ? data
            : data?.message || "Unable to get AI response",
        );
      }
    } finally {
      requestRef.current = null;

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="card bg-base-200 p-5 w-full max-w-lg gap-4">
      <h2 className="text-xl font-bold">✨ AI Developer Assistant</h2>

      {/* Assistant mode selection */}
      <select
        className="select select-bordered w-full"
        aria-label="Assistant mode"
        value={mode}
        disabled={loading}
        onChange={(event) => {
          setMode(event.target.value);
          setResult(null);
          setError("");
        }}
      >
        <option value="rag">RAG Assistant</option>
        <option value="tools">Function Calling Assistant</option>
        <option value="agent">AI Agent — Smart Collaboration</option>
        <option value="mcp">MCP-Powered AI Agent</option>
      </select>

      {/* Privacy information */}
      <p className="text-sm opacity-70">
        Ask questions about eligible developer profiles. Your question and
        retrieved profile details are processed by Gemini.
      </p>

      {/* Question form */}
      <form onSubmit={handleAsk} className="flex flex-col gap-3">
        <textarea
          className="textarea textarea-bordered w-full"
          aria-label="Ask AI a question"
          placeholder="Find MERN developers and explain their skills..."
          value={question}
          maxLength={300}
          disabled={loading}
          onChange={(event) => setQuestion(event.target.value)}
        />

        <p className="text-xs opacity-60 text-right">
          {question.length}/300 characters
        </p>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || question.trim().length < 3}
        >
          {loading ? "Generating answer..." : "Ask AI"}
        </button>
      </form>

      {/* Loading indicator */}
      {loading && (
        <div className="flex items-center gap-2">
          <span
            className="loading loading-spinner"
            role="status"
            aria-label="Generating answer"
          />

          <span className="text-sm">Processing your question...</span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}

      {/* AI response */}
      {result && (
        <div className="flex flex-col gap-3">
          {/* MCP connection and discovered tools */}
          {result.transport === "mcp" && (
            <div className="border border-base-300 rounded-lg p-3">
              <span className="badge badge-success">MCP Connected</span>

              <p className="text-sm font-semibold mt-3">Discovered MCP Tools</p>

              <div className="flex flex-wrap gap-2 mt-2">
                {Array.isArray(result.discoveredTools) &&
                  result.discoveredTools.map((tool) => (
                    <span key={tool} className="badge badge-outline">
                      {tool}
                    </span>
                  ))}
              </div>
            </div>
          )}
          {/* Agent execution statistics */}
          {typeof result.iterations === "number" && (
            <div className="stats stats-vertical sm:stats-horizontal shadow">
              <div className="stat">
                <div className="stat-title">Agent Iterations</div>

                <div className="stat-value text-xl">{result.iterations}</div>
              </div>

              <div className="stat">
                <div className="stat-title">Tool Calls</div>

                <div className="stat-value text-xl">
                  {result.totalToolCalls}
                </div>
              </div>
            </div>
          )}

          {/* Agent execution limit warning */}
          {result.status === "limit_reached" && (
            <p className="text-warning text-xs">
              Agent execution limit reached. Answer based on available
              information.
            </p>
          )}

          {/* Tools executed by Gemini */}
          {Array.isArray(result.toolsUsed) && result.toolsUsed.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold">Tools Used</h3>

              <div className="flex flex-wrap gap-2">
                {result.toolsUsed.map((tool, index) => (
                  <span
                    key={`${tool}-${index}`}
                    className="badge badge-success"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI-generated answer */}
          <h3 className="font-semibold">AI Answer</h3>

          <p className="whitespace-pre-wrap text-sm">
            {result.answer || "No answer available."}
          </p>

          {/* Semantic search fallback warning */}
          {result.semanticAvailable === false && (
            <p className="text-warning text-xs">
              Answer based on keyword retrieval.
            </p>
          )}

          {/* Retrieved developer sources */}
          <h3 className="font-semibold">Retrieved Sources</h3>

          {Array.isArray(result.sources) && result.sources.length > 0 ? (
            result.sources.map((source) => (
              <div
                key={source.sourceId}
                className="border border-base-300 rounded-lg p-3"
              >
                <p className="font-medium">
                  [{source.sourceId}] {source.name}
                </p>

                <p className="text-xs opacity-70">
                  {Array.isArray(source.skills) && source.skills.length > 0
                    ? source.skills.join(", ")
                    : "No skills listed"}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm opacity-60">No developer sources returned.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
