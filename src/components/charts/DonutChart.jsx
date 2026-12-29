/**
 * Ring chart with content in the centre.
 * @param {{label: string, value: number, color: string}[]} props.segments
 * @param {number} props.total - Full ring value. Defaults to the sum of the segments.
 */
const DonutChart = ({ segments, total, label, children, className = 'h-52 w-52' }) => {
  const sum = segments.reduce((value, segment) => value + segment.value, 0);
  const full = total || sum;
  const arcs = segments.reduce((list, segment) => {
    const length = full ? Math.min(100, (segment.value / full) * 100) : 0;
    const start = list.length ? list[list.length - 1].start + list[list.length - 1].length : 0;
    return [...list, { ...segment, start, length }];
  }, []);

  return (
    <div className={`relative shrink-0 ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="13" className="stroke-primary-100 dark:stroke-gray-800" />
        {arcs.filter((arc) => arc.length > 0).map((arc) => (
          <circle
            key={arc.label}
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={arc.color}
            strokeWidth="13"
            pathLength="100"
            strokeDasharray={`${arc.length} ${100 - arc.length}`}
            strokeDashoffset={-arc.start}
          >
            <title>{`${arc.label}: ${arc.value.toLocaleString('en-IN')}`}</title>
          </circle>
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
};

export default DonutChart;
