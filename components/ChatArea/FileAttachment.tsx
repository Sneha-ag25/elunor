import { DocumentStatus } from "@/types/Document";

type Props = {
  fileName: string;
  status: DocumentStatus;
  pageCount?: number;
  error?: string;
  isActive?: boolean;
  onClick?: () => void;
};

export default function FileAttachment({
  fileName,
  status,
  pageCount,
  error,
  isActive = false,
  onClick,
}: Props) {
  const statusStyles: Record<DocumentStatus, string> = {
    processing: "border-amber-500/40 bg-amber-950/20",
    ready: isActive
      ? "border-violet-500/70 bg-zinc-900"
      : "border-zinc-800 bg-zinc-900 hover:border-zinc-700",
    failed: "border-red-500/50 bg-red-950/25",
  };

  return (
    <div className="pb-1">
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex max-w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer ${statusStyles[status]}`}
      >
        <span className="mt-0.5 text-lg leading-none" aria-hidden="true">
          {status === "processing" ? "⏳" : status === "failed" ? "⚠️" : "📄"}
        </span>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="truncate text-sm font-medium text-white max-w-[260px]">
              {fileName}
            </p>
            {status === "processing" && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                Processing…
              </span>
            )}
            {status === "ready" && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                Ready{pageCount ? ` · ${pageCount}p` : ""}
              </span>
            )}
            {status === "failed" && (
              <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[11px] font-medium text-red-300">
                Failed
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-zinc-400">
            {status === "processing" &&
              "Extracting selectable text in your browser…"}
            {status === "ready" &&
              (isActive
                ? "Active document · Click to view PDF"
                : "Click to switch to this PDF")}
            {status === "failed" &&
              (error || "Could not extract text from this PDF.")}
          </p>
        </div>
      </button>
    </div>
  );
}
