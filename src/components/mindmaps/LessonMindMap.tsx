import { lessonMindMap } from "@/data/mindmap";

const BRANCH_POS = [
  { x: 250, y: 110 },
  { x: 250, y: 350 },
  { x: 670, y: 110 },
  { x: 670, y: 350 },
];

const CHILD_X = [70, 830, 70, 830];

export function LessonMindMap() {
  const { center, branches } = lessonMindMap;
  const cx = 460;
  const cy = 230;

  return (
    <figure className="rounded-lg border border-line bg-surface p-4">
      <figcaption className="mb-2 flex items-center justify-between">
        <span className="text-sm font-bold text-ink">خريطة الدرس</span>
        <span className="text-[11px] text-muted">أربع مجموعات، كل واحدة بتغذّي المعادلة</span>
      </figcaption>
      <svg
        viewBox="0 0 920 460"
        role="img"
        aria-label="خريطة ذهنية لمعادلة مانينج: المدخلات وهندسة المقطع والمخرجات والحدود"
        className="h-auto w-full"
      >
        <g stroke="var(--line-strong)" strokeWidth="1.6" fill="none">
          {branches.map((branch, index) => {
            const pos = BRANCH_POS[index];
            const childX = CHILD_X[index];
            return (
              <g key={branch.title}>
                <path
                  d={`M ${cx} ${cy} C ${(cx + pos.x) / 2} ${cy}, ${(cx + pos.x) / 2} ${pos.y}, ${pos.x} ${pos.y}`}
                />
                {branch.children.map((child, childIndex) => {
                  const offset = (childIndex - (branch.children.length - 1) / 2) * 40;
                  return (
                    <path
                      key={child}
                      d={`M ${pos.x} ${pos.y} C ${(pos.x + childX) / 2} ${pos.y}, ${(pos.x + childX) / 2} ${pos.y + offset}, ${childX} ${pos.y + offset}`}
                    />
                  );
                })}
              </g>
            );
          })}
        </g>

        <g>
          <rect
            x={cx - 105}
            y={cy - 30}
            width={210}
            height={60}
            rx={14}
            fill="var(--majra-navy)"
          />
          <text
            x={cx}
            y={cy + 7}
            textAnchor="middle"
            fill="var(--majra-aqua)"
            fontSize="18"
            fontWeight="700"
            direction="rtl"
          >
            {center}
          </text>
        </g>

        {branches.map((branch, index) => {
          const pos = BRANCH_POS[index];
          const childX = CHILD_X[index];
          return (
            <g key={branch.title}>
              <rect
                x={pos.x - 70}
                y={pos.y - 19}
                width={140}
                height={38}
                rx={10}
                fill="var(--surface-2)"
                stroke="var(--majra-turquoise)"
                strokeWidth="1.4"
              />
              <text
                x={pos.x}
                y={pos.y + 5}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="14"
                fontWeight="700"
                direction="rtl"
              >
                {branch.title}
              </text>
              {branch.children.map((child, childIndex) => {
                const offset = (childIndex - (branch.children.length - 1) / 2) * 40;
                return (
                  <g key={child}>
                    <circle
                      cx={childX + (index < 2 ? 96 : -96)}
                      cy={pos.y + offset}
                      r={3.5}
                      fill="var(--majra-gold)"
                    />
                    <text
                      x={childX}
                      y={pos.y + offset + 5}
                      textAnchor="middle"
                      fill="var(--muted)"
                      fontSize="13"
                      direction="rtl"
                    >
                      {child}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
