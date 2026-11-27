import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#dfe7f2] py-4 bg-white/50">
      <div className="text-center">
        <p className="text-xs font-semibold text-[#5b6b82]">
          Designed and developed by{" "}
          <Link
            href="https://portfolio-berglins-projects.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#0e1f3b] hover:text-primary transition-colors underline-offset-4 hover:underline"
          >
            BERGLIN YSA VICLITO
          </Link>
        </p>
      </div>
    </footer>
  );
}
