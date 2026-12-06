import type { FC } from "react";

interface StarSpec {
  x: number;
  y: number;
  r: number;
  tone: "ivory" | "gold" | "cool";
  twinkle?: 1 | 2 | 3;
}

// Crisp, fine starry night sky inspired by the DPC ChMS dark dashboard.
const STARS: StarSpec[] = [
  { x: 34, y: 28, r: 0.9, tone: "ivory", twinkle: 1 },
  { x: 78, y: 66, r: 0.7, tone: "cool" },
  { x: 118, y: 34, r: 1.15, tone: "ivory" },
  { x: 162, y: 88, r: 0.8, tone: "gold", twinkle: 2 },
  { x: 204, y: 22, r: 1.3, tone: "gold", twinkle: 3 },
  { x: 248, y: 58, r: 0.75, tone: "ivory" },
  { x: 294, y: 98, r: 0.85, tone: "cool" },
  { x: 336, y: 38, r: 1.0, tone: "ivory", twinkle: 1 },
  { x: 382, y: 74, r: 0.7, tone: "ivory" },
  { x: 428, y: 26, r: 1.2, tone: "cool", twinkle: 2 },
  { x: 470, y: 86, r: 0.85, tone: "ivory" },
  { x: 516, y: 48, r: 0.95, tone: "gold" },
  { x: 562, y: 18, r: 1.35, tone: "ivory", twinkle: 1 },
  { x: 604, y: 72, r: 0.75, tone: "cool" },
  { x: 648, y: 42, r: 1.1, tone: "ivory", twinkle: 3 },
  { x: 694, y: 92, r: 0.85, tone: "gold" },
  { x: 738, y: 28, r: 1.25, tone: "ivory", twinkle: 2 },
  { x: 782, y: 64, r: 0.8, tone: "cool" },
  { x: 826, y: 22, r: 1.4, tone: "gold", twinkle: 1 },
  { x: 872, y: 54, r: 0.9, tone: "ivory" },
  { x: 916, y: 32, r: 1.15, tone: "cool", twinkle: 3 },
  { x: 960, y: 84, r: 1.25, tone: "ivory", twinkle: 2 },
  { x: 1006, y: 40, r: 0.9, tone: "gold" },
  { x: 1052, y: 68, r: 1.35, tone: "ivory", twinkle: 1 },
  { x: 1098, y: 24, r: 1.05, tone: "cool" },
  { x: 1144, y: 94, r: 1.2, tone: "gold", twinkle: 2 },
  { x: 1190, y: 44, r: 0.95, tone: "ivory" },
  { x: 1236, y: 76, r: 1.4, tone: "gold", twinkle: 3 },
  { x: 1284, y: 30, r: 1.0, tone: "ivory" },
  { x: 1332, y: 62, r: 1.25, tone: "cool", twinkle: 1 },
  { x: 1380, y: 26, r: 1.1, tone: "ivory" },
  { x: 1416, y: 88, r: 0.9, tone: "gold", twinkle: 2 },
  // Mid sky
  { x: 56, y: 136, r: 0.75, tone: "ivory" },
  { x: 138, y: 158, r: 0.9, tone: "cool", twinkle: 2 },
  { x: 224, y: 128, r: 0.8, tone: "ivory" },
  { x: 312, y: 164, r: 0.7, tone: "gold" },
  { x: 408, y: 142, r: 0.85, tone: "ivory" },
  { x: 496, y: 174, r: 0.95, tone: "cool", twinkle: 1 },
  { x: 584, y: 132, r: 1.1, tone: "gold", twinkle: 3 },
  { x: 668, y: 162, r: 0.8, tone: "ivory" },
  { x: 742, y: 126, r: 0.95, tone: "ivory" },
  { x: 806, y: 172, r: 1.2, tone: "cool", twinkle: 2 },
  { x: 868, y: 120, r: 1.0, tone: "ivory" },
  { x: 934, y: 152, r: 1.3, tone: "gold", twinkle: 1 },
  { x: 996, y: 116, r: 0.85, tone: "ivory" },
  { x: 1062, y: 166, r: 1.1, tone: "cool", twinkle: 3 },
  { x: 1126, y: 138, r: 1.2, tone: "ivory", twinkle: 1 },
  { x: 1188, y: 180, r: 0.9, tone: "gold" },
  { x: 1254, y: 128, r: 1.3, tone: "ivory", twinkle: 2 },
  { x: 1318, y: 168, r: 1.0, tone: "cool" },
  { x: 1386, y: 142, r: 1.15, tone: "ivory", twinkle: 3 },
  // Lower sky accents
  { x: 92, y: 224, r: 0.7, tone: "ivory" },
  { x: 264, y: 248, r: 0.75, tone: "cool" },
  { x: 454, y: 232, r: 0.8, tone: "ivory", twinkle: 2 },
  { x: 626, y: 218, r: 0.85, tone: "gold" },
  { x: 708, y: 254, r: 0.95, tone: "ivory", twinkle: 1 },
  { x: 846, y: 228, r: 0.85, tone: "cool" },
  { x: 1024, y: 242, r: 1.05, tone: "ivory", twinkle: 3 },
  { x: 1154, y: 224, r: 1.1, tone: "gold" },
  { x: 1278, y: 258, r: 0.95, tone: "ivory", twinkle: 2 },
  { x: 1372, y: 232, r: 1.0, tone: "cool" },
  { x: 1412, y: 286, r: 0.8, tone: "ivory" },
];

const STAR_FILL: Record<StarSpec["tone"], string> = {
  ivory: "#f6f1e4",
  gold: "#ebd08c",
  cool: "#cfe0ee",
};

const FAR_STARS = STARS.filter((_, idx) => idx % 2 === 0);
const NEAR_STARS = STARS.filter((_, idx) => idx % 2 === 1);

const StarTile: FC<{ stars: StarSpec[]; withGlints?: boolean }> = ({
  stars,
  withGlints = false,
}) => (
  <svg
    className="night-stars-tile"
    viewBox="0 0 1440 520"
    preserveAspectRatio="xMidYMin slice"
  >
    {stars.map((star, idx) => (
      <circle
        key={idx}
        cx={star.x}
        cy={star.y}
        r={star.r}
        fill={STAR_FILL[star.tone]}
        className={star.twinkle ? `night-star twinkle-${star.twinkle}` : "night-star"}
      />
    ))}
    {withGlints && (
      <>
        <g className="night-glint twinkle-1" transform="translate(826 22)">
          <path d="M0 -6.5 L1 -1 L6.5 0 L1 1 L0 6.5 L-1 1 L-6.5 0 L-1 -1 Z" fill="#efd395" />
        </g>
        <g className="night-glint twinkle-2" transform="translate(1236 76)">
          <path d="M0 -5.5 L0.85 -0.85 L5.5 0 L0.85 0.85 L0 5.5 L-0.85 0.85 L-5.5 0 L-0.85 -0.85 Z" fill="#f6f1e4" />
        </g>
        <g className="night-glint twinkle-3" transform="translate(562 18)">
          <path d="M0 -5 L0.75 -0.75 L5 0 L0.75 0.75 L0 5 L-0.75 0.75 L-5 0 L-0.75 -0.75 Z" fill="#dce9f4" />
        </g>
      </>
    )}
  </svg>
);

/** Starry night sky, shooting stars, and soft drifting clouds shown only in dark mode. */
export const HeroNightSky: FC = () => (
  <div className="hero-night-sky" aria-hidden="true">
    {/* Slowly drifting parallax starfield */}
    <div className="night-stars">
      <div className="night-stars-track night-stars-far">
        <StarTile stars={FAR_STARS} />
        <StarTile stars={FAR_STARS} />
      </div>
      <div className="night-stars-track night-stars-near">
        <StarTile stars={NEAR_STARS} withGlints />
        <StarTile stars={NEAR_STARS} withGlints />
      </div>
    </div>

    {/* Staggered shooting stars streaking across different parts of the sky */}
    <span className="night-shooting-star shooting-1" />
    <span className="night-shooting-star shooting-2" />
    <span className="night-shooting-star shooting-3" />
    <span className="night-shooting-star shooting-4" />
    <span className="night-shooting-star shooting-5" />
    <span className="night-shooting-star shooting-6" />

    {/* Soft, wispy drifting night clouds (two seamless parallax layers) */}
    <div className="night-clouds-layer night-clouds-far">
      <div className="night-clouds-track">
        <span className="night-cloud cloud-a" />
        <span className="night-cloud cloud-b" />
        <span className="night-cloud cloud-c" />
        <span className="night-cloud cloud-a" />
        <span className="night-cloud cloud-b" />
        <span className="night-cloud cloud-c" />
      </div>
    </div>
    <div className="night-clouds-layer night-clouds-near">
      <div className="night-clouds-track">
        <span className="night-cloud cloud-d" />
        <span className="night-cloud cloud-e" />
        <span className="night-cloud cloud-d" />
        <span className="night-cloud cloud-e" />
      </div>
    </div>
  </div>
);
