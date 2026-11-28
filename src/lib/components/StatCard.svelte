<script lang="ts">
  let {
    label,
    value,
    sublabel,
    color = 'gray'
  }: {
    label: string;
    value: string | number;
    sublabel?: string;
    color?: 'gray' | 'indigo' | 'emerald' | 'amber' | 'red';
  } = $props();

  const colorClass = $derived(
    color === 'indigo'
      ? 'text-indigo-600'
      : color === 'emerald'
        ? 'text-emerald-600'
        : color === 'amber'
          ? 'text-amber-600'
          : color === 'red'
            ? 'text-red-600'
            : 'text-gray-800'
  );
</script>

<div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
  <p class="text-sm font-medium text-gray-500">{label}</p>
  <p class="text-3xl font-bold {colorClass} mt-1">{value}</p>
  {#if sublabel}
    <p class="text-xs text-gray-400 mt-1">{sublabel}</p>
  {/if}
</div>