export function FarmersDogLogo({ className }: { className?: string }) {
  return (
    <div 
      className={`rounded-full flex items-center justify-center text-white font-bold leading-tight text-center ${className}`}
      style={{ backgroundColor: '#E85D3F', fontSize: '8px' }}
    >
      <span>
        The<br/>Farmer's<br/>Dog
      </span>
    </div>
  );
}
