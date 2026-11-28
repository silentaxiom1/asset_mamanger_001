<script lang="ts">
  interface Segment {
    label: string;
    value: number;
    color: string;
  }
  let {
    segments,
    size = 220,
    thickness = 40,
    centerLabel,
    centerValue
  }: {
    segments: Segment[];
    size?: number;
    thickness?: number;
    centerLabel?: string;
    centerValue?: string | number;
  } = $props();

  const total = $derived(segments.reduce((s, d) => s + d.value, 0));
  const cx = $derived(size / 2);
  const cy = $derived(size / 2);
  const radius = $derived((size - thickness) / 2);
  const innerR = $derived(radius - thickness);

  const arcs = $derived.by(() => {
    if (total === 0) return [];
    let cum = 0;
    const r = radius;
    const ir = innerR;
    return segments
      .filter((s) => s.value > 0)
      .map((s) => {
        const startFrac = cum / total;
        cum += s.value;
        const endFrac = cum / total;
        const startAngle = startFrac * 2 * Math.PI - Math.PI / 2;
        const endAngle = endFrac * 2 * Math.PI - Math.PI / 2;
        const large = endAngle - startAngle > Math.PI ? 1 : 0;

        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const x3 = cx + ir * Math.cos(endAngle);
        const y3 = cy + ir * Math.sin(endAngle);
        const x4 = cx + ir * Math.cos(startAngle);
        const y4 = cy + ir * Math.sin(startAngle);

        const path = [
          `M ${x1} ${y1}`,
          `A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`,
          `L ${x3} ${y3}`,
          `A ${ir} ${ir} 0 ${large} 0 ${x4} ${y4}`,
          'Z'
        ].join(' ');

        return { ...s, path };
      });
  });
</script>

<div class="flex flex-col sm:flex-row items-center gap-6">
  <svg width={size} height={size} viewBox="0 0 {size} {size}" class="shrink-0">
    {#if arcs.length === 0}
      <circle cx={cx} cy={cy} r={radius} fill="#f3f4f6" />
      <circle cx={cx} cy={cy} r={innerR} fill="white" />
    {:else}
      {#each arcs as arc (arc.label)}
        <path d={arc.path} fill={arc.color}>
          <title>{arc.label}: {arc.value}</title>
        </path>
      {/each}
    {/if}
    {#if centerValue !== undefined}
      <text
        x={cx}
        y={cy - 4}
        text-anchor="middle"
        fill="#6b7280"
        font-size="12"
      >
        {centerLabel}
      </text>
      <text
        x={cx}
        y={cy + 18}
        text-anchor="middle"
        fill="#1f2937"
        font-size="22"
        font-weight="700"
      >
        {centerValue}
      </text>
    {/if}
  </svg>

  <ul class="w-full space-y-2">
    {#each segments as s}
      <li class="flex items-center gap-2 text-sm">
        <span class="w-3 h-3 rounded-sm shrink-0" style="background:{s.color}"></span>
        <span class="text-gray-700 truncate">{s.label}</span>
        <span class="ml-auto text-gray-500 font-medium">{s.value}</span>
      </li>
    {/each}
  </ul>
</div>