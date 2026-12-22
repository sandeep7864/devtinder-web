const SimilarityBadge = ({ score }) => {
  if (score === undefined) {
    return null;
  }

  const isValidScore = Number.isFinite(score) && score >= -1 && score <= 1;

  if (!isValidScore) {
    return (
      <div className="rounded-lg border border-base-content/20 p-3 my-3">
        <span className="badge badge-outline">Similarity unavailable</span>

        <p className="text-xs opacity-70 mt-2">
          A profile similarity score is not available yet.
        </p>
      </div>
    );
  }

  const percentage = score * 100;

  const progressValue = Math.max(0, percentage);

  return (
    <div className="rounded-lg border border-base-content/20 p-3 my-3">
      <div className="flex justify-between items-center gap-2">
        <span className="text-sm font-semibold">✨ AI profile similarity</span>

        <span className="font-bold text-primary">{percentage.toFixed(1)}%</span>
      </div>

      <progress
        className="progress progress-primary w-full mt-2"
        value={progressValue}
        max={100}
        aria-label="Positive profile similarity"
      />

      <p className="text-xs opacity-70 mt-2">
        Based on semantic similarity between your skills and professional bios.
        Not a match probability.
      </p>
    </div>
  );
};

export default SimilarityBadge;
