import { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { BASE_URL } from "../UTILS/constants";

const AIAssistant = () => {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("rag");

  const requestRef = useRef(null);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  const suggestedQuestions =
    mode === "rag"
      ? [
          "Find MERN developers",
          "Find Python developers",
          "Find React developers",
        ]
      : [
          "Analyze my technical skills",
          "Find developers who complement my skills",
          "Show my current connections",
        ];

  const handleAsk = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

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
    <div className="card bg-base-200 p-4 sm:p-6 w-full min-w-0 rounded-2xl shadow-sm gap-4">
      {/* Assistant heading */}

      <div>
        <span className="badge badge-primary badge-outline mb-3">
          Intelligent Assistant
        </span>

        <h2 className="text-xl sm:text-2xl font-bold">
          ✨ AI Developer Assistant
        </h2>

        <p className="text-sm opacity-70 mt-2">
          Discover developers, explore your network and find suitable
          collaborators with AI.
        </p>
      </div>

      {/* Assistant mode */}

      <div className="flex flex-col gap-2">
        <label htmlFor="assistant-mode" className="text-sm font-medium">
          Assistant mode
        </label>

        <select
          id="assistant-mode"
          className="select select-bordered w-full h-12 text-base"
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
      </div>

      {/* Mode description */}

      <div className="bg-base-300 rounded-xl p-3 text-xs leading-relaxed">
        {mode === "rag" &&
          "Retrieves relevant developer profiles and generates grounded answers using RAG."}

        {mode === "tools" &&
          "Uses function calling to retrieve developer profiles and connection information."}

        {mode === "agent" &&
          "Performs multi-step reasoning and tool execution to answer your questions."}

        {mode === "mcp" &&
          "Uses Model Context Protocol to discover and execute developer networking tools."}
      </div>

      {/* Privacy disclosure */}

      <p className="text-xs opacity-60">
        Your question and retrieved profile details are processed by Gemini.
      </p>

      {/* Suggested questions */}

      <div className="space-y-2">
        <p className="text-xs font-semibold opacity-70">TRY ASKING</p>

        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="btn btn-outline btn-sm h-auto min-h-9 whitespace-normal"
              disabled={loading}
              onClick={() => setQuestion(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Question form */}

      <form onSubmit={handleAsk} className="flex flex-col gap-3">
        <textarea
          className="textarea textarea-bordered w-full min-h-28 text-base resize-y"
          aria-label="Ask AI a question"
          placeholder="Ask anything about developers or your network..."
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
          className="btn btn-primary w-full h-12"
          disabled={loading || question.trim().length < 3}
        >
          {loading && <span className="loading loading-spinner loading-sm" />}

          {loading ? "Generating answer..." : "✨ Ask AI"}
        </button>
      </form>

      {/* Loading indicator */}

      {loading && (
        <div
          role="status"
          className="flex items-center gap-3 bg-base-300 rounded-xl p-4"
        >
          <span
            className="loading loading-spinner text-primary"
            aria-label="Generating answer"
          />

          <span className="text-sm">Processing your question...</span>
        </div>
      )}

      {/* Error message */}

      {error && (
        <div role="alert" className="alert alert-error text-sm wrap-break-word">
          {error}
        </div>
      )}

      {/* AI response */}

      {result && (
        <div className="flex flex-col gap-4 min-w-0">
          <div className="divider my-1" />

          {/* MCP information */}

          {result.transport === "mcp" && (
            <div className="bg-base-300 rounded-xl p-4">
              <span className="badge badge-success h-auto whitespace-normal">
                MCP Execution Successful
              </span>

              <p className="text-sm font-semibold mt-3">Discovered MCP Tools</p>

              <div className="flex flex-wrap gap-2 mt-2">
                {Array.isArray(result.discoveredTools) &&
                  result.discoveredTools.map((tool) => (
                    <span
                      key={tool}
                      className="badge badge-outline h-auto break-all"
                    >
                      {tool}
                    </span>
                  ))}
              </div>
            </div>
          )}

          {/* Agent execution statistics */}

          {typeof result.iterations === "number" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-base-300 rounded-xl p-3 sm:p-4">
                <p className="text-xs opacity-70">Agent Iterations</p>

                <p className="text-2xl font-bold text-primary mt-1">
                  {result.iterations}
                </p>
              </div>

              <div className="bg-base-300 rounded-xl p-3 sm:p-4">
                <p className="text-xs opacity-70">Tool Calls</p>

                <p className="text-2xl font-bold text-primary mt-1">
                  {result.totalToolCalls}
                </p>
              </div>
            </div>
          )}

          {/* Agent execution limit */}

          {result.status === "limit_reached" && (
            <p className="text-warning text-xs">
              Agent execution limit reached. Answer based on available
              information.
            </p>
          )}

          {/* Executed tools */}

          {Array.isArray(result.toolsUsed) && result.toolsUsed.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold">Tools Used</h3>

              <div className="flex flex-wrap gap-2">
                {result.toolsUsed.map((tool, index) => (
                  <span
                    key={`${tool}-${index}`}
                    className="badge badge-success badge-outline h-auto break-all"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI-generated answer */}

          <h3 className="text-lg font-bold">✨ AI Answer</h3>

          <div
            className="bg-base-300 rounded-xl p-4 text-sm leading-relaxed wrap-break-word overflow-x-auto
              [&_p]:mb-3
              [&_ul]:list-disc
              [&_ul]:pl-5
              [&_ol]:list-decimal
              [&_ol]:pl-5
              [&_li]:mb-2
              [&_h1]:text-xl
              [&_h1]:font-bold
              [&_h2]:text-lg
              [&_h2]:font-bold
              [&_h3]:font-semibold
              [&_strong]:font-bold
              [&_pre]:overflow-x-auto"
          >
            <ReactMarkdown
              skipHtml
              disallowedElements={["img"]}
              components={{
                a: ({ children }) => <span>{children}</span>,
              }}
            >
              {result.answer || "No answer available."}
            </ReactMarkdown>
          </div>

          {/* Semantic search fallback */}

          {result.semanticAvailable === false && (
            <p className="text-warning text-xs">
              Answer based on keyword retrieval.
            </p>
          )}

          {/* Retrieved sources */}

          {Array.isArray(result.sources) && result.sources.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Retrieved Sources</h3>

              {result.sources.map((source) => (
                <div
                  key={source.sourceId}
                  className="border border-base-content/10 bg-base-300 rounded-xl p-3"
                >
                  <p className="font-medium wrap-break-word">
                    [{source.sourceId}] {source.name}
                  </p>

                  <p className="text-xs opacity-70 mt-1 wrap-break-word">
                    {Array.isArray(source.skills) && source.skills.length > 0
                      ? source.skills.join(", ")
                      : "No skills listed"}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs opacity-50">
            AI-generated responses may contain inaccuracies. Verify developer
            information before making decisions.
          </p>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
