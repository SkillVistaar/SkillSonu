export default function LoadingRing({
  size = 'md', // 'sm' | 'md' | 'lg'
  className = '',
}) {
  const sizeClasses =
    size === 'sm'
      ? 'w-4 h-4 border-2'
      : size === 'lg'
      ? 'w-10 h-10 border-[3px]'
      : 'w-6 h-6 border-2'

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block sv-loading-ring border-blue-500 ${sizeClasses} ${className}`}
    />
  )
}
