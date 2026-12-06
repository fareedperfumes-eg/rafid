interface BrandMarkProps {
  size?: number;
  className?: string;
}

/** The channel mark: a bed, two banks and a flow line with a gold origin dot. */
export function BrandMark({ size = 44, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="شعار مَجْرَى"
      className={className}
    >
      <rect x="0.5" y="0.5" width="47" height="47" rx="13" fill="var(--majra-navy)" />
      <path
        d="M11 31c4.5-9 9-9 13.5 0S34 40 38 31"
        fill="none"
        stroke="var(--majra-turquoise)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M11 24c4.5-7 9-7 13.5 0S34 31 38 24"
        fill="none"
        stroke="var(--majra-aqua)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="38" cy="24" r="2.6" fill="var(--majra-gold)" />
    </svg>
  );
}
