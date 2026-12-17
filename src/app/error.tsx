"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full border border-[#26302a] rounded-2xl bg-[#121814] p-8 text-center">
        <div className="font-data text-[10px] tracking-[0.3em] text-[#d6ad58]">CIVITAS</div>
        <h1 className="font-display text-2xl mt-2">Module failed to load</h1>
        <p className="mt-3 text-[13px] text-[#9aa69b] leading-relaxed">
          This section hit a runtime error. The research dataset is unaffected — retry the module or move to another tab.
          {error.digest ? ` Reference: ${error.digest}` : ""}
        </p>
        <button
          onClick={reset}
          className="mt-5 px-5 py-2.5 rounded-lg bg-[#d6ad58] text-[#10160f] text-[13px] font-semibold hover:bg-[#e0be73]"
        >
          Retry module
        </button>
      </div>
    </div>
  );
}
