<script lang="ts">
  let {
    title,
    onclose,
    size = 'md',
    children
  }: {
    title: string;
    onclose: () => void;
    size?: 'sm' | 'md' | 'lg';
    children: import('svelte').Snippet;
  } = $props();

  const width = $derived(
    size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg'
  );

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose();
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
  <!-- Backdrop as a real button: keyboard + screen-reader friendly -->
  <button
    type="button"
    class="absolute inset-0 w-full h-full bg-black/50 backdrop-blur-sm cursor-default"
    onclick={onclose}
    aria-label="Close dialog"
    tabindex="-1"
  ></button>

  <!-- Dialog: tabindex="-1" satisfies a11y requirement, allows programmatic focus -->
  <div
    class="relative bg-white rounded-xl shadow-2xl w-full {width} max-h-[90vh] flex flex-col"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    tabindex="-1"
  >
    <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
      <h2 class="text-lg font-semibold text-gray-800">{title}</h2>
      <button
        type="button"
        onclick={onclose}
        class="text-gray-400 hover:text-gray-700 text-2xl leading-none"
        aria-label="Close"
      >
        &times;
      </button>
    </div>
    <div class="p-6 overflow-y-auto">
      {@render children()}
    </div>
  </div>
</div>