/**
 * Faithful geometric thin uppercase wordmark inspired by https://bydesignworks.com/
 * Official brand sand color: #cbb18d
 */
export function BrandLogo({
  className = "h-5",
  tone = "sand",
}: {
  className?: string;
  tone?: "sand" | "slate" | "white";
}) {
  const stroke = tone === "sand" ? "#cbb18d" : tone === "white" ? "#ffffff" : "#41484f";
  return (
    <svg
      viewBox="0 0 262 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="BY DESIGN"
      role="img"
    >
      {/* B */}
      <path
        d="M3 4H16.5C21.2 4 24.5 6.8 24.5 10.9C24.5 14.3 22 16.9 18.4 17.5C22.8 18 25.8 20.8 25.8 24.8C25.8 29.1 22.3 32 17 32H3V4ZM3 17.6H16.2"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Y */}
      <path
        d="M36 4L48.5 19.8L61 4M48.5 19.8V32"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* D */}
      <path
        d="M84 4H95C104.2 4 110.5 9.8 110.5 18C110.5 26.2 104.2 32 95 32H84V4Z"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* E */}
      <path
        d="M142 4H122V32H142M122 17.8H139.2"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* S */}
      <path
        d="M172.5 8.5C170.5 5.4 166.8 4 162.8 4C156.8 4 152.8 7 152.8 11.2C152.8 15.6 156.9 16.9 163.2 18C169.8 19.1 174 20.7 174 25.3C174 29.6 169.8 32.3 163.3 32.3C158.1 32.3 154.2 30.3 151.9 27.1"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* I */}
      <path d="M186 4V32" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      {/* G */}
      <path
        d="M222.5 9.5C220 6 216 4 211.2 4C202.9 4 197 10.1 197 18C197 26 202.9 32.2 211.5 32.2C218.2 32.2 223.8 28.4 223.8 20.2H213.8"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* N */}
      <path
        d="M235 32V4L255 32V4"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Crisp architectural wordmark using exact tracking & clean SVG glyph stroke for N */
export function ByDesignWordmark({
  size = "md",
  tone = "sand",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "sand" | "slate" | "white";
}) {
  const color = tone === "sand" ? "#cbb18d" : tone === "white" ? "#ffffff" : "#41484f";
  const fontSize = size === "lg" ? 26 : size === "sm" ? 16 : 20;
  const tracking = size === "lg" ? "0.28em" : "0.24em";
  return (
    <span
      className="inline-block select-none font-light uppercase leading-none"
      style={{
        fontFamily: "'Roboto', 'Helvetica Neue', Arial, sans-serif",
        fontSize,
        letterSpacing: tracking,
        color,
        fontWeight: 300,
      }}
    >
      BY DESIGN
    </span>
  );
}
