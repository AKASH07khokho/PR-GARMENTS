export default function Logo({ dark = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`w-9 h-9 flex items-center justify-center border ${
          dark ? 'border-[#0E0E0E] bg-[#0E0E0E] text-[#F8F5F0]' : 'border-[#F8F5F0] bg-[#F8F5F0] text-[#0E0E0E]'
        } font-serif text-sm tracking-widest font-semibold`}
      >
        PR
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-serif text-lg tracking-[0.22em] font-semibold ${dark ? 'text-[#0E0E0E]' : 'text-[#F8F5F0]'}`}>
          PR GARMENTS
        </span>
        <span className={`text-[9px] tracking-[0.35em] uppercase mt-0.5 ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
          Atelier • Est. 2026
        </span>
      </div>
    </div>
  );
}
