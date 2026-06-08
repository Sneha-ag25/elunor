export default function Sidebar() {
  return (
    <aside className="w-64 border-r border-zinc-800 p-4">
      <h1 className="text-2xl font-bold mb-8">
        Elunor
      </h1>

      <button className="w-full bg-white text-black py-2 rounded-lg font-medium">
        + New Chat
      </button>

      <div className="mt-8 space-y-3 text-zinc-400">
        <p className="hover:text-white cursor-pointer">
          Physics Notes
        </p>

        <p className="hover:text-white cursor-pointer">
          DSA Practice
        </p>

        <p className="hover:text-white cursor-pointer">
          Quantum Revision
        </p>
      </div>
    </aside>
  );
}