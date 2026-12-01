export default function Logo({ dark = true, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <img
        src={`${import.meta.env.BASE_URL}logo.jpg`}
        alt="PR Garments Logo"
        className="w-11 h-11 object-cover rounded-sm border border-[#E6DEC8] shadow-sm"
      />
      <div className="flex flex-col leading-none">
        <span className={`font-serif text-lg tracking-[0.18em] font-semibold ${dark ? 'text-[#0E0E0E]' : 'text-[#F8F5F0]'}`}>
          PR Garments
        </span>
        <span className={`text-[9px] tracking-[0.28em] uppercase mt-0.5 ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
          Periyandaver • Atelier
        </span>
      </div>
    </div>
  );
}
