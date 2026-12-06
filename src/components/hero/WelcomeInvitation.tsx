import { ArrowUpRight, HeartHandshake } from "lucide-react";

export function WelcomeInvitation({ motionRunning = false }: { motionRunning?: boolean }) {
  return (
    <a
      className="model-welcome-card"
      href="#what-to-expect"
      aria-label="Come as you are — see what to expect on your first Sunday"
      style={{ animationPlayState: motionRunning ? "running" : "paused" }}
    >
      <span className="model-welcome-top">
        <span className="model-card-label">YOUR FIRST SUNDAY</span>
        <HeartHandshake size={19} strokeWidth={1.3} />
      </span>
      <strong>Come as you are.</strong>
      <span className="model-welcome-description">A seat for you. A family in Christ.</span>
      <span className="model-welcome-footer">
        What to expect <ArrowUpRight size={14} />
      </span>
    </a>
  );
}

export function ChurchHomeDetails() {
  return (
    <div className="church-home-details">
      <span className="eyebrow">COBANGBANG, DAET · CAMARINES NORTE</span>
      <a className="text-link" href="#location">
        Explore our church home <ArrowUpRight size={14} />
      </a>
    </div>
  );
}
