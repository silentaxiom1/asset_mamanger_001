<script lang="ts">
  import { untrack } from 'svelte';
  import type { Asset, AssetType, AssetStatus } from '#lib/types';
  import { assetTypes, assetStatuses } from '#lib/types';

  let {
    asset,
    onsubmit,
    oncancel
  }: {
    asset?: Asset | null;
    onsubmit: (data: Omit<Asset, 'id'>) => void;
    oncancel: () => void;
  } = $props();

  // `asset` is only read once to seed the form — untrack() makes that explicit
  // and silences the `state_referenced_locally` warning.
  let name = $state(untrack(() => asset?.name ?? ''));
  let type = $state<AssetType>(untrack(() => asset?.type ?? 'Laptop'));
  let status = $state<AssetStatus>(untrack(() => asset?.status ?? 'In Stock'));
  let assignedTo = $state(untrack(() => asset?.assignedTo ?? ''));
  let serialNumber = $state(untrack(() => asset?.serialNumber ?? ''));
  let purchaseDate = $state(
    untrack(() => asset?.purchaseDate ?? new Date().toISOString().slice(0, 10))
  );
  let value = $state<number>(untrack(() => asset?.value ?? 0));
  let notes = $state(untrack(() => asset?.notes ?? ''));

  let errors = $state<{ name?: string; serialNumber?: string }>({});

  function onStatusChange(e: Event) {
    status = (e.currentTarget as HTMLSelectElement).value as AssetStatus;
    if (status !== 'Assigned') assignedTo = '';
  }

  function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!serialNumber.trim()) errs.serialNumber = 'Serial number is required';
    errors = errs;
    if (Object.keys(errs).length) return;

    onsubmit({
      name: name.trim(),
      type,
      status,
      assignedTo: status === 'Assigned' ? assignedTo.trim() : '',
      serialNumber: serialNumber.trim(),
      purchaseDate,
      value: Number(value) || 0,
      notes: notes.trim()
    });
  }
</script>

<form onsubmit={onSubmit} class="space-y-4">
  <div>
    <label for="af-name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
    <input
      id="af-name"
      type="text"
      bind:value={name}
      placeholder="e.g. MacBook Pro 16&quot;"
      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
    {#if errors.name}<p class="text-xs text-red-600 mt-1">{errors.name}</p>{/if}
  </div>

  <div class="grid grid-cols-2 gap-4">
    <div>
      <label for="af-type" class="block text-sm font-medium text-gray-700 mb-1">Type</label>
      <select
        id="af-type"
        value={type}
        onchange={(e) => (type = (e.currentTarget as HTMLSelectElement).value as AssetType)}
        class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
      >
        {#each assetTypes as t}<option value={t}>{t}</option>{/each}
      </select>
    </div>
    <div>
      <label for="af-status" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
      <select
        id="af-status"
        value={status}
        onchange={onStatusChange}
        class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
      >
        {#each assetStatuses as s}<option value={s}>{s}</option>{/each}
      </select>
    </div>
  </div>

  <div>
    <label for="af-assignee" class="block text-sm font-medium text-gray-700 mb-1">
      Assigned To
      {#if status !== 'Assigned'}
        <span class="text-gray-400 font-normal">(only when Assigned)</span>
      {/if}
    </label>
    <input
      id="af-assignee"
      type="text"
      bind:value={assignedTo}
      disabled={status !== 'Assigned'}
      placeholder="Employee name or department"
      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:text-gray-400"
    />
  </div>

  <div class="grid grid-cols-2 gap-4">
    <div>
      <label for="af-serial" class="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
      <input
        id="af-serial"
        type="text"
        bind:value={serialNumber}
        placeholder="SN-XXXX"
        class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      {#if errors.serialNumber}<p class="text-xs text-red-600 mt-1">{errors.serialNumber}</p>{/if}
    </div>
    <div>
      <label for="af-date" class="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
      <input
        id="af-date"
        type="date"
        bind:value={purchaseDate}
        class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  </div>

  <div>
    <label for="af-value" class="block text-sm font-medium text-gray-700 mb-1">Value (USD)</label>
    <input
      id="af-value"
      type="number"
      min="0"
      step="1"
      bind:value={value}
      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    />
  </div>

  <div>
    <label for="af-notes" class="block text-sm font-medium text-gray-700 mb-1">Notes</label>
    <textarea
      id="af-notes"
      bind:value={notes}
      rows="2"
      class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    ></textarea>
  </div>

  <div class="flex justify-end gap-3 pt-2">
    <button
      type="button"
      onclick={oncancel}
      class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
    >
      Cancel
    </button>
    <button
      type="submit"
      class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
    >
      {asset ? 'Save Changes' : 'Add Asset'}
    </button>
  </div>
</form>