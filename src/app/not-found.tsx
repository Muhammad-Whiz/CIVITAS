import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0c110e] text-[#edf2ec] px-4">
      <div className="max-w-md text-center">
        <div className="font-data text-[10px] tracking-[0.3em] text-[#d6ad58]">CIVITAS · 404</div>
        <h1 className="font-display text-4xl mt-3">No such district on the map</h1>
        <p className="mt-3 text-[13px] text-[#9aa69b] leading-relaxed">
          The route you followed is not part of the platform. Return to the intelligence baseline.
        </p>
        <Link href="/" className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-[#d6ad58] text-[#10160f] text-[13px] font-semibold hover:bg-[#e0be73]">
          Back to CIVITAS
        </Link>
      </div>
    </div>
  );
}
