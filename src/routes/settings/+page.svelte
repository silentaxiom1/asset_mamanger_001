<script lang="ts">
  import { profile } from '#lib/stores/profile.svelte';
  import { assets } from '#lib/stores/assets.svelte';
  import type { Asset } from '#lib/types';
  import Modal from '#lib/components/Modal.svelte';
  import { downloadFile } from '#lib/utils';

  let name = $state(profile.profile.name);
  let email = $state(profile.profile.email);
  let role = $state(profile.profile.role);
  let savedFlash = $state(false);

  function saveProfile(e: SubmitEvent) {
    e.preventDefault();
    profile.save({
      name: name.trim() || 'Anonymous',
      email: email.trim(),
      role: role.trim()
    });
    savedFlash = true;
    setTimeout(() => (savedFlash = false), 1800);
  }

  function exportJSON() {
    downloadFile(
      `assets-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(assets.items, null, 2),
      'application/json'
    );
  }

  let importError = $state('');

  async function importJSON(e: Event) {
    importError = '';
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error('Expected an array of assets');
      const validated: Asset[] = data.map((item: any, i: number) => {
        if (!item || typeof item !== 'object') throw new Error(`Item ${i} is invalid`);
        return {
          id: String(item.id ?? `AST-IMP-${i + 1}`),
          name: String(item.name ?? 'Unnamed'),
          type: item.type ?? 'Laptop',
          status: item.status ?? 'In Stock',
          assignedTo: String(item.assignedTo ?? ''),
          serialNumber: String(item.serialNumber ?? ''),
          purchaseDate: String(item.purchaseDate ?? ''),
          value: Number(item.value) || 0,
          notes: String(item.notes ?? '')
        };
      });
      assets.setAll(validated);
    } catch (err) {
      importError = err instanceof Error ? err.message : 'Invalid file';
    } finally {
      input.value = '';
    }
  }

  let resetOpen = $state(false);
  let clearOpen = $state(false);

  function doReset() {
    assets.reset();
    resetOpen = false;
  }
  function doClear() {
    assets.setAll([]);
    clearOpen = false;
  }
</script>

<div class="max-w-3xl space-y-6">
  <!-- Profile -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-1">Profile</h2>
    <p class="text-sm text-gray-500 mb-4">Displayed in the sidebar and header.</p>
    <form onsubmit={saveProfile} class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label for="p-name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            id="p-name"
            type="text"
            bind:value={name}
            class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label for="p-role" class="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <input
            id="p-role"
            type="text"
            bind:value={role}
            class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      <div>
        <label for="p-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          id="p-email"
          type="email"
          bind:value={email}
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <div class="flex items-center gap-3">
        <button
          type="submit"
          class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >Save Profile</button>
        {#if savedFlash}
          <span class="text-sm text-emerald-600 font-medium">Saved ✓</span>
        {/if}
      </div>
    </form>
  </section>

  <!-- Data management -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-1">Data Management</h2>
    <p class="text-sm text-gray-500 mb-4">
      Assets are automatically saved to your browser's local storage.
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="border border-gray-200 rounded-lg p-4">
        <h3 class="font-medium text-gray-800 mb-1">Export JSON</h3>
        <p class="text-xs text-gray-500 mb-3">Download all assets as JSON.</p>
        <button
          onclick={exportJSON}
          class="w-full px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
        >Export</button>
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <h3 class="font-medium text-gray-800 mb-1">Import JSON</h3>
        <p class="text-xs text-gray-500 mb-3">Replace all assets from a JSON file.</p>
        <label
          class="block w-full px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium text-center cursor-pointer"
        >
          Choose File
          <input type="file" accept=".json,application/json" onchange={importJSON} class="hidden" />
        </label>
      </div>
      <div class="border border-gray-200 rounded-lg p-4">
        <h3 class="font-medium text-gray-800 mb-1">Reset to Demo Data</h3>
        <p class="text-xs text-gray-500 mb-3">Restore the original 10 sample assets.</p>
        <button
          onclick={() => (resetOpen = true)}
          class="w-full px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
        >Reset</button>
      </div>
      <div class="border border-red-200 bg-red-50 rounded-lg p-4">
        <h3 class="font-medium text-red-800 mb-1">Clear All Data</h3>
        <p class="text-xs text-red-600 mb-3">Delete every asset. This cannot be undone.</p>
        <button
          onclick={() => (clearOpen = true)}
          class="w-full px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
        >Clear All</button>
      </div>
    </div>
    {#if importError}
      <p class="text-sm text-red-600 mt-3">{importError}</p>
    {/if}
  </section>

  <!-- About -->
  <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <h2 class="text-lg font-semibold text-gray-800 mb-1">About</h2>
    <p class="text-sm text-gray-600">
      AssetHub · IT Asset Management Dashboard — built with SvelteKit, Svelte 5 runes, and Tailwind CSS.
    </p>
  </section>
</div>

{#if resetOpen}
  <Modal title="Reset to demo data?" onclose={() => (resetOpen = false)} size="sm">
    <p class="text-gray-700 mb-6">
      This will replace all current assets with the 10 sample assets. Continue?
    </p>
    <div class="flex justify-end gap-3">
      <button
        onclick={() => (resetOpen = false)}
        class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
      >Cancel</button>
      <button
        onclick={doReset}
        class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
      >Reset</button>
    </div>
  </Modal>
{/if}

{#if clearOpen}
  <Modal title="Clear all assets?" onclose={() => (clearOpen = false)} size="sm">
    <p class="text-gray-700 mb-6">
      This will permanently delete <strong>all {assets.total} assets</strong>. Continue?
    </p>
    <div class="flex justify-end gap-3">
      <button
        onclick={() => (clearOpen = false)}
        class="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
      >Cancel</button>
      <button
        onclick={doClear}
        class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
      >Delete All</button>
    </div>
  </Modal>
{/if}