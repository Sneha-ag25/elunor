type Props = {
  role: "user" | "ai" | "error";
  text: string;
};

export default function MessageBubble({ role, text }: Props) {
  const styles =
    role === "user"
      ? "bg-white text-black ml-auto"
      : role === "error"
      ? "bg-red-950/40 text-red-200 border border-red-500/40"
      : "bg-zinc-900 text-zinc-100 border border-zinc-800";

  return (
    <div
      role={role === "error" ? "alert" : undefined}
      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${styles}`}
    >
      {text}
    </div>
  );
}
