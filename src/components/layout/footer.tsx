export function Footer() {
  return (
    <footer className="border-t border-brown-200 bg-cream-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍽️</span>
            <span className="font-bold text-brown-800">맛도리원정대</span>
          </div>
          <p className="text-sm text-brown-500">
            맛있는 곳은 우리가 찾아간다!
          </p>
          <p className="text-xs text-brown-400">
            &copy; 2026 맛도리원정대. 맛집탐방동아리.
          </p>
        </div>
      </div>
    </footer>
  );
}
