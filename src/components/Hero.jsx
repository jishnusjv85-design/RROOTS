import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { MAX_DURATION_SECONDS, PRICE_INR } from "@/lib/catalog";

const HERO_IMAGE = "https://media.base44.com/images/public/6b28ea2d65034d54973d2558/9c9575dee84e71faac66fc994a8410d0_generated_5e0346ff.png";
const TITLE = "MASTER THE TERMINAL";

function SplitTitle({ text }) {
  return text.split(" ").map((word, wi, words) => (
    <span key={wi}>
      {word.split("").map((ch, ci) => (
        <span key={ci} className="hs7-ltr">
          {ch}
        </span>
      ))}
      {wi < words.length - 1 ? " " : null}
    </span>
  ));
}

export default function Hero() {
  return (
    <section className="hs7-section hs7-anim" aria-label="RootLab — Linux, AWS, Cloud and DevOps sessions">
      <Image src={HERO_IMAGE} alt="" aria-hidden="true" className="hs7-bg" fittingType="fill" />
      <div className="hs7-scrim" aria-hidden="true" />

      <div className="hs7-content">
        <p className="hs7-eyebrow">linux · aws · cloud · devops</p>
        <h1 className="hs7-title">
          <SplitTitle text={TITLE} />
        </h1>
        <p className="hs7-body">
          Focused sessions on the tools that run production — each one {MAX_DURATION_SECONDS / 60} minutes or
          less. Pay ₹{PRICE_INR} once for a video and watch it whenever you need it.
        </p>
        <Link to="/videos" className="hs7-cta">
          Browse sessions
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}