interface LoadingProps {
  fullPage?: boolean;
  text?: string;
}

export function Loading({ fullPage = false, text = 'Loading...' }: LoadingProps) {
  const content = (
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500"></div>
      <p className="text-gray-600">{text}</p>
    </div>
  );

  if (fullPage) {
    return <div className="flex h-screen items-center justify-center bg-gray-50">{content}</div>;
  }

  return <div className="flex items-center justify-center py-8">{content}</div>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}
