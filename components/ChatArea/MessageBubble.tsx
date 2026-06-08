type Props = {
  role: string;
  text: string;
};

export default function MessageBubble({
  role,
  text,
}: Props) {
  return (
    <div
      className={`max-w-[80%] p-4 rounded-2xl ${
        role === "user"
          ? "bg-white text-black ml-auto"
          : "bg-zinc-900 text-white"
      }`}
    >
      {text}
    </div>
  );
}