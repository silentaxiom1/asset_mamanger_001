<script lang="ts">
  import { assets } from '#lib/stores/assets.svelte';
  import { typeColors, statusColors } from '#lib/types';
  import StatCard from '#lib/components/StatCard.svelte';
  import PieChart from '#lib/components/PieChart.svelte';
  import BarChart from '#lib/components/BarChart.svelte';
  import StatusBadge from '#lib/components/StatusBadge.svelte';
  import { formatCurrency, formatDate } from '#lib/utils';

  const typeSegments = $derived.by(() => {
    const counts = assets.byType();
    return Object.entries(counts)
      .map(([label, value]) => ({ label, value, color: typeColors[label] ?? '#9ca3af' }))
      .sort((a, b) => b.value - a.value);
  });

  const statusBars = $derived.by(() => {
    const counts = assets.byStatus();
    return Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      color: statusColors[label] ?? '#9ca3af'
    }));
  });

  const recent = $derived(assets.items.slice(-5).reverse());

  const utilizationPct = $derived(
    assets.total ? Math.round((assets.assigned / assets.total) * 100) : 0
  );
</script>

<div class="space-y-6">
  <!-- KPIs -->
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
    <StatCard label="Total Assets" value={assets.total} sublabel="All inventory items" color="gray" />
    <StatCard
      label="Assigned"
      value={assets.assigned}
      sublabel={`${utilizationPct}% utilization`}
      color="indigo"
    />
    <StatCard
      label="In Stock"
      value={assets.inStock}
      sublabel="Available for deployment"
      color="emerald"
    />
    <StatCard
      label="Total Value"
      value={formatCurrency(assets.totalValue)}
      sublabel={`${formatCurrency(assets.assignedValue)} assigned`}
      color="amber"
    />
  </div>

  <!-- Charts -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Assets by Type</h3>
      <PieChart
        segments={typeSegments}
        centerLabel="Total"
        centerValue={assets.total}
      />
    </div>
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Assets by Status</h3>
      <BarChart data={statusBars} />
    </div>
  </div>

  <!-- Recent assets -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
      <h3 class="text-lg font-semibold text-gray-800">Recent Assets</h3>
      <a href="/assets" class="text-sm font-medium text-indigo-600 hover:text-indigo-800">
        View all →
      </a>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-50 text-gray-500 uppercase tracking-wider text-xs">
          <tr>
            <th class="px-6 py-3 font-medium">Asset ID</th>
            <th class="px-6 py-3 font-medium">Name</th>
            <th class="px-6 py-3 font-medium">Type</th>
            <th class="px-6 py-3 font-medium">Assigned To</th>
            <th class="px-6 py-3 font-medium">Status</th>
            <th class="px-6 py-3 font-medium">Value</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          {#each recent as a (a.id)}
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 font-medium text-gray-800 whitespace-nowrap">{a.id}</td>
              <td class="px-6 py-4 text-gray-700">{a.name}</td>
              <td class="px-6 py-4 text-gray-600">{a.type}</td>
              <td class="px-6 py-4 text-gray-600">{a.assignedTo || '—'}</td>
              <td class="px-6 py-4"><StatusBadge status={a.status} /></td>
              <td class="px-6 py-4 text-gray-700 whitespace-nowrap">{formatCurrency(a.value)}</td>
            </tr>
          {/each}
          {#if recent.length === 0}
            <tr>
              <td colspan="6" class="px-6 py-10 text-center text-gray-500">
                No assets yet. <a href="/assets" class="text-indigo-600 hover:underline">Add one →</a>
              </td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </div>
</div>