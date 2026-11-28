<script lang="ts">
  interface Bar {
    label: string;
    value: number;
    color?: string;
  }
  let {
    data,
    max,
    valueFormat
  }: {
    data: Bar[];
    max?: number;
    valueFormat?: (v: number) => string;
  } = $props();

  const maxVal = $derived(max ?? Math.max(1, ...data.map((d) => d.value)));
</script>

<div class="space-y-3">
  {#each data as d}
    <div>
      <div class="flex justify-between text-sm mb-1">
        <span class="text-gray-700">{d.label}</span>
        <span class="text-gray-500 font-medium">
          {valueFormat ? valueFormat(d.value) : d.value}
        </span>
      </div>
      <div class="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          class="h-full rounded-full transition-all"
          style="width: {Math.round((d.value / maxVal) * 100)}%; background: {d.color ?? '#6366f1'}"
        ></div>
      </div>
    </div>
  {/each}
</div>