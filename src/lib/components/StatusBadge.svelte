<script lang="ts">
  import type { AssetStatus } from '#lib/types';

  let { status }: { status: AssetStatus } = $props();

  const styles: Record<AssetStatus, string> = {
    Assigned: 'bg-indigo-100 text-indigo-800',
    'In Stock': 'bg-emerald-100 text-emerald-800',
    'Under Maintenance': 'bg-amber-100 text-amber-800',
    Retired: 'bg-gray-200 text-gray-700'
  };
</script>

<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {styles[status]}">
  {status}
</span>