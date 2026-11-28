<script lang="ts">
  import { assets } from '#lib/stores/assets.svelte';
  import type { Asset, AssetStatus, AssetType } from '#lib/types';
  import { assetStatuses, assetTypes } from '#lib/types';
  import StatusBadge from '#lib/components/StatusBadge.svelte';
  import Modal from '#lib/components/Modal.svelte';
  import AssetForm from '#lib/components/AssetForm.svelte';
  import { formatCurrency, formatDate } from '#lib/utils';

  let search = $state('');
  let statusFilter = $state<'all' | AssetStatus>('all');
  let typeFilter = $state<'all' | AssetType>('all');
  let sortBy = $state<'id' | 'name' | 'value' | 'purchaseDate'>('id');
  let sortDir = $state<'asc' | 'desc'>('asc');

  let showForm = $state(false);
  let editing = $state<Asset | null>(null);
  let deleting = $state<Asset | null>(null);

  const filtered = $derived.by(() => {
    const q = search.trim().toLowerCase();
    const list = assets.items.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (typeFilter !== 'all' && a.type !== typeFilter) return false;
      if (q) {
        const hay = `${a.id} ${a.name} ${a.assignedTo} ${a.serialNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'id') cmp = a.id.localeCompare(b.id);
      else if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'value') cmp = a.value - b.value;
      else if (sortBy === 'purchaseDate') cmp = a.purchaseDate.localeCompare(b.purchaseDate);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  });

  function openAdd() {
    editing = null;
    showForm = true;
  }
  function openEdit(a: Asset) {
    editing = a;
    showForm = true;
  }
  function closeForm() {
    showForm = false;
    editing = null;
  }
  function handleSubmit(data: Omit<Asset, 'id'>) {
    if (editing) assets.update(editing.id, data);
    else assets.add(data);
    closeForm();
  }
  function doDelete() {
    if (deleting) {
      assets.remove(deleting.id);
      deleting = null;
    }
  }
  function toggleSort(col: typeof sortBy) {
    if (sortBy === col) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    else {
      sortBy = col;
      sortDir = 'asc';
    }
  }
  function clearFilters() {
    search = '';
    statusFilter = 'all';
    typeFilter = 'all';
  }

  const sortArrow = (col: typeof sortBy) =>
    sortBy === col ? (sortDir === 'asc' ? '↑' : '↓') : '';
</script>

<div class="space-y-4">
  <!-- Toolbar -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col lg:flex-row gap-3 lg:items-center">
    <div class="flex-1 min-w-0">
      <input
        type="search"
        placeholder="Search by ID, name, assignee, or serial…"
        bind:value={search}
        class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
    <div class="flex flex-wrap gap-3">
      <select
        value={statusFilter}
        onchange={(e) =>
          (statusFilter = (e.currentTarget as HTMLSelectElement).value as 'all' | AssetStatus)}
        class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
      >
        <option value="all">All Statuses</option>
        {#each assetStatuses as s}<option value={s}>{s}</option>{/each}
      </select>
      <select
        value={typeFilter}
        onchange={(e) =>
          (typeFilter = (e.currentTarget as HTMLSelectElement).value as 'all' | AssetType)}
        class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
      >
        <option value="all">All Types</option>
        {#each assetTypes as t}<option value={t}>{t}</option>{/each}
      </select>
      <button
        onclick={openAdd}
        class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap"
      >
        + Add Asset
      </button>
    </div>
  </div>

  <!-- Table -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-50 text-gray-500 uppercase tracking-wider text-xs">
          <tr>
            <th class="px-4 py-3 font-medium">
              <button class="hover:text-gray-800" onclick={() => toggleSort('id')}>
                ID {sortArrow('id')}
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button class="hover:text-gray-800" onclick={() => toggleSort('name')}>
                Name {sortArrow('name')}
              </button>
            </th>
            <th class="px-4 py-3 font-medium">Type</th>
            <th class="px-4 py-3 font-medium">Assigned To</th>
            <th class="px-4 py-3 font-medium">Status</th>
            <th class="px-4 py-3 font-medium">
              <button class="hover:text-gray-800" onclick={() => toggleSort('value')}>
                Value {sortArrow('value')}
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button class="hover:text-gray-800" onclick={() => toggleSort('purchaseDate')}>
                Purchased {sortArrow('purchaseDate')}
              </button>
            </th>
            <th class="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          {#each filtered as a (a.id)}
            <tr class="hover:bg-gray-50">
              <td class="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{a.id}</td>
              <td class="px-4 py-3 text-gray-700">{a.name}</td>
              <td class="px-4 py-3 text-gray-600">{a.type}</td>
              <td class="px-4 py-3 text-gray-600">{a.assignedTo || '—'}</td>
              <td class="px-4 py-3"><StatusBadge status={a.status} /></td>
              <td class="px-4 py-3 text-gray-700 whitespace-nowrap">{formatCurrency(a.value)}</td>
              <td class="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDate(a.purchaseDate)}</td>
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <button
                  onclick={() => openEdit(a)}
                  class="text-indigo-600 hover:text-indigo-800 font-medium mr-3"
                >Edit</button>
                <button
                  onclick={() => (deleting = a)}
                  class="text-red-600 hover:text-red-800 font-medium"
                >Delete</button>
              </td>
            </tr>
          {/each}
          {#if filtered.length === 0}
            <tr>
              <td colspan="8" class="px-6 py-14 text-center text-gray-500">
                {#if assets.total === 0}
                  No assets yet. Click <strong>+ Add Asset</strong> to create one.
                {:else}
                  No assets match your filters.
                  <button onclick={clearFilters} class="text-indigo-600 hover:underline ml-1">
                    Clear filters
                  </button>
                {/if}
              </td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
    <div class="px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
      Showing {filtered.length} of {assets.total} assets
    </div>
  </div>
</div>

{#if showForm}
  <Modal
    title={editing ? `Edit ${editing.id}` : 'Add Asset'}
    onclose={closeForm}
    size="lg"
  >
    <AssetForm asset={editing} onsubmit={handleSubmit} oncancel={closeForm} />
  </Modal>
{/if}

{#if deleting}
  <Modal title="Delete Asset" onclose={() => (deleting = null)} size="sm">
    <p class="text-gray-700 mb-6">
      Are you sure you want to delete
      <strong>{deleting.name}</strong> ({deleting.id})? This action cannot be undone.
    </p>
    <div class="flex justify-end gap-3">
      <button
        onclick={() => (deleting = null)}
        class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
      >Cancel</button>
      <button
        onclick={doDelete}
        class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
      >Delete</button>
    </div>
  </Modal>
{/if}