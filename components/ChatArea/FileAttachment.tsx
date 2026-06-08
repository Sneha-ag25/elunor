type Props = {
  fileName: string;
  onClick?: () => void;
};

export default function FileAttachment({
  fileName,
  onClick,
}: Props) {
  return (
    <div
      className="px-6 pb-2 cursor-pointer"
      onClick={onClick}
    > 
      <div
        className="
          inline-flex
          items-center
          gap-3
          bg-zinc-900
          border
          border-zinc-800
          rounded-2xl
          px-4
          py-3
        "
      >
        <span className="text-lg">📄</span>

        <div>
          <p className="text-sm text-white">
            {fileName}
          </p>

          <p className="text-xs text-zinc-500">
            PDF attached
          </p>
        </div>
      </div>
    </div>
  );
}