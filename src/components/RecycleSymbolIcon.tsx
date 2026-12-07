import { useEffect, useState } from 'react';

interface RecycleSymbolIconProps {
  number: string;
  code: string;
  size?: number;
  className?: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
}

export const RecycleSymbolIcon = ({
  number,
  code,
  size = 54,
  className = '',
  imageUrl,
  fallbackImageUrl
}: RecycleSymbolIconProps) => {
  const [hasError, setHasError] = useState(false);
  const [resolvedImageUrl, setResolvedImageUrl] = useState(imageUrl);

  useEffect(() => {
    setResolvedImageUrl(imageUrl);
    setHasError(false);
  }, [imageUrl]);

  // Nếu người dùng cung cấp ảnh tùy chỉnh và ảnh tải thành công
  if (imageUrl && !hasError) {
    return (
      <div 
        className={`inline-flex flex-col items-center justify-center select-none ${className}`}
        style={{ width: size, minHeight: size }}
        id={`recycle-symbol-${number}-${code.toLowerCase()}`}
      >
        <img
          src={resolvedImageUrl}
          alt={`Mã ${number} - ${code}`}
          onError={() => {
            if (fallbackImageUrl && resolvedImageUrl !== fallbackImageUrl) {
              setResolvedImageUrl(fallbackImageUrl);
              return;
            }
            setHasError(true);
          }}
          style={{ width: size, height: size, objectFit: 'contain' }}
          className="rounded-lg shadow-2xs hover:scale-105 transition-transform"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div 
      className={`inline-flex flex-col items-center justify-center select-none ${className}`}
      style={{ width: size, minHeight: size }}
      id={`recycle-symbol-${number}-${code.toLowerCase()}`}
    >
      <svg
        viewBox="0 0 100 96"
        width={size}
        height={size * 0.96}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-neutral-900"
      >
        {/* Top vertex arrow */}
        <path
          d="M48.5 7 L57 22 H41 L45.5 14.5 C36 19 28 26 23.5 35 L17 31 C22.5 20.5 32 12.5 44 8 Z"
          fill="currentColor"
        />
        {/* Right bottom arrow */}
        <path
          d="M87 63 L74 76 L74 60 L80.5 60 C80.5 48.5 73.5 38 63 32.5 L66.5 25.5 C79 32 87.5 45 87.5 59.5 Z"
          fill="currentColor"
        />
        {/* Left bottom arrow */}
        <path
          d="M21.5 74 L14 59 H30 L25 67 C34.5 72 45 72.5 55 69 L57.5 76.5 C45 80.5 32 79.5 21.5 74 Z"
          fill="currentColor"
        />

        {number !== '00' && (
          <text x="50" y="56" textAnchor="middle" fontSize="24" fontWeight="800" fill="currentColor">
            {number}
          </text>
        )}
        {number !== '00' && code !== number && (
          <text x="50" y="94" textAnchor="middle" fontSize="14" fontWeight="800" fill="currentColor">
            {code}
          </text>
        )}
      </svg>
    </div>
  );
};
