<script lang="ts">
  import { assets } from '#lib/stores/assets.svelte';
  import { statusColors, typeColors } from '#lib/types';
  import StatCard from '#lib/components/StatCard.svelte';
  import PieChart from '#lib/components/PieChart.svelte';
  import BarChart from '#lib/components/BarChart.svelte';
  import { downloadFile, formatCurrency, toCSV } from '#lib/utils';

  const typeValue = $derived.by(() => {
    const result: Record<string, { count: number; value: number }> = {};
    for (const a of assets.items) {
      if (!result[a.type]) result[a.type] = { count: 0, value: 0 };
      result[a.type].count += 1;
      result[a.type].value += a.value || 0;
    }
    return Object.entries(result).sort((a, b) => b[1].value - a[1].value);
  });

  const topAssets = $derived([...assets.items].sort((a, b) => b.value - a.value).slice(0, 5));

  const avgValue = $derived(
    assets.total ? Math.round(assets.totalValue / assets.total) : 0
  );

  const statusBars = $derived.by(() => {
    const counts = assets.byStatus();
    return Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      color: statusColors[label] ?? '#9ca3af'
    }));
  });

  const typeValueBars = $derived(
    typeValue.map(([label, v]) => ({
      label,
      value: v.value,
      color: typeColors[label] ?? '#9ca3af'
    }))
  );

  const statusSegments = $derived.by(() => {
    const counts = assets.byStatus();
    return Object.entries(counts)
      .map(([label, value]) => ({ label, value, color: statusColors[label] ?? '#9ca3af' }))
      .sort((a, b) => b.value - a.value);
  });

  function exportCSV() {
    const rows = assets.items.map((a) => ({
      ID: a.id,
      Name: a.name,
      Type: a.type,
      Status: a.status,
      'Assigned To': a.assignedTo,
      'Serial Number': a.serialNumber,
      'Purchase Date': a.purchaseDate,
      Value: a.value,
      Notes: a.notes
    }));
    const csv = toCSV(rows);
    downloadFile(
      `assets-report-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv'
    );
  }
</script>

<div class="space-y-6">
  <!-- Summary -->
  <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
    <StatCard label="Inventory Items" value={assets.total} color="gray" />
    <StatCard label="Total Value" value={formatCurrency(assets.totalValue)} color="emerald" />
    <StatCard label="Average Value" value={formatCurrency(avgValue)} color="indigo" />
    <StatCard
      label="Needs Attention"
      value={assets.maintenance + assets.retired}
      sublabel={`${assets.maintenance} maintenance · ${assets.retired} retired`}
      color="amber"
    />
  </div>

  <!-- Actions -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between flex-wrap gap-3">
    <div>
      <h3 class="font-semibold text-gray-800">Export</h3>
      <p class="text-sm text-gray-500">Download the full asset inventory as CSV.</p>
    </div>
    <button
      onclick={exportCSV}
      class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
    >
      Download CSV
    </button>
  </div>

  <!-- Charts -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Status Distribution</h3>
      <PieChart segments={statusSegments} centerLabel="Assets" centerValue={assets.total} />
    </div>
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Asset Count by Status</h3>
      <BarChart data={statusBars} />
    </div>
  </div>

  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h3 class="text-lg font-semibold text-gray-800 mb-4">Value by Asset Type</h3>
    <BarChart data={typeValueBars} valueFormat={(v) => formatCurrency(v)} />
  </div>

  <!-- Type breakdown table -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200">
      <h3 class="text-lg font-semibold text-gray-800">Breakdown by Type</h3>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-50 text-gray-500 uppercase tracking-wider text-xs">
          <tr>
            <th class="px-6 py-3 font-medium">Type</th>
            <th class="px-6 py-3 font-medium">Count</th>
            <th class="px-6 py-3 font-medium">Total Value</th>
            <th class="px-6 py-3 font-medium">Avg Value</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          {#each typeValue as [label, v]}
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-3 font-medium text-gray-800">{label}</td>
              <td class="px-6 py-3 text-gray-700">{v.count}</td>
              <td class="px-6 py-3 text-gray-700">{formatCurrency(v.value)}</td>
              <td class="px-6 py-3 text-gray-700">
                {formatCurrency(v.count ? Math.round(v.value / v.count) : 0)}
              </td>
            </tr>
          {/each}
          {#if typeValue.length === 0}
            <tr>
              <td colspan="4" class="px-6 py-10 text-center text-gray-500">No data</td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Top assets -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200">
      <h3 class="text-lg font-semibold text-gray-800">Top 5 Most Valuable Assets</h3>
    </div>
    <ol class="divide-y divide-gray-100">
      {#each topAssets as a, i (a.id)}
        <li class="px-6 py-3 flex items-center gap-4">
          <span class="w-6 text-gray-400 font-semibold text-sm">{i + 1}</span>
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-800 truncate">{a.name}</p>
            <p class="text-xs text-gray-500">{a.id} · {a.type}</p>
          </div>
          <span class="font-semibold text-gray-800">{formatCurrency(a.value)}</span>
        </li>
      {/each}
      {#if topAssets.length === 0}
        <li class="px-6 py-10 text-center text-gray-500">No assets</li>
      {/if}
    </ol>
  </div>
</div>