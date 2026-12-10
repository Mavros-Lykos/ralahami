export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="relative">
        <img
          src="/ralahami/ralahami-greeting.jpg"
          alt=""
          className="h-28 w-28 rounded-[1.5rem] border-4 border-white object-cover shadow-[0_18px_40px_-24px_rgba(19,44,38,0.45)]"
        />
      </div>
      <p className="mt-6 font-display text-xl text-[#132c26]">Ralahami</p>
      <p className="mt-2 text-sm text-[#3d5a50]">Opening the desk…</p>
      <span className="mt-5 h-1.5 w-24 overflow-hidden rounded-full bg-[#e7dcc4]">
        <span className="block h-full w-1/2 animate-pulse rounded-full bg-[#0e4a3c]" />
      </span>
    </div>
  );
}
