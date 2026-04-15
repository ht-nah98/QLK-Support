export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a12]/50 backdrop-blur-sm">
      <div className="relative">
        {/* Animated outer ring */}
        <div className="h-12 w-12 rounded-full border-2 border-indigo-500/20" />
        <div className="absolute inset-0 h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-indigo-500" />
        
        {/* Pulse inner point */}
        <div className="absolute inset-0 m-auto h-2 w-2 animate-pulse rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
      </div>
    </div>
  );
}
