import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "../UTILS/constants";

const AIAssistant = () => {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  useEffect(() => {
    return () => requestRef.current?.abort();
  }, []);

  const handleAsk = async (event) => {
    event.preventDefault();

    if (requestRef.current || question.trim().length < 3) return;

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        BASE_URL + "/ai/assistant",
        { question: question.trim() },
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
        setError(err.response?.data?.message || "Unable to get AI response");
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

      <p className="text-sm opacity-70">
        Ask questions about eligible developer profiles. Your question and
        retrieved profile details are processed by Gemini.
      </p>

      <form onSubmit={handleAsk} className="flex flex-col gap-3">
        <textarea
          className="textarea textarea-bordered w-full"
          placeholder="Find MERN developers and explain their skills..."
          value={question}
          maxLength={300}
          disabled={loading}
          onChange={(event) => setQuestion(event.target.value)}
        />

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || question.trim().length < 3}
        >
          {loading ? "Generating answer..." : "Ask AI"}
        </button>
      </form>

      {loading && (
        <span
          className="loading loading-spinner"
          role="status"
          aria-label="Generating answer"
        />
      )}

      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}

      {result && (
        <div className="flex flex-col gap-3">
          <h3 className="font-semibold">AI Answer</h3>

          <p className="whitespace-pre-wrap text-sm">{result.answer}</p>

          {result.semanticAvailable === false && (
            <p className="text-warning text-xs">
              Answer based on keyword retrieval.
            </p>
          )}

          <h3 className="font-semibold">Retrieved Sources</h3>

          {result.sources?.map((source) => (
            <div
              key={source.sourceId}
              className="border border-base-300 rounded-lg p-3"
            >
              <p className="font-medium">
                [{source.sourceId}] {source.name}
              </p>

              <p className="text-xs opacity-70">{source.skills.join(", ")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
