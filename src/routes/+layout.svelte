<script lang="ts">
  import { untrack } from 'svelte';
  import { browser } from '$app/env';
  import '../app.css';
  import { page } from '$app/state';
  import { profile } from '#lib/stores/profile.svelte';
  import { assets } from '#lib/stores/assets.svelte';

  let { children } = $props();

  const isDesktopMQ = '(min-width: 1024px)';

  // `browser` is false during SSR — window is undefined there.
  // The $effect below re-syncs on the client and handles live changes.
  let isDesktop = $state(browser ? window.matchMedia(isDesktopMQ).matches : false);

  // Intentional one-time seed from isDesktop; untrack() silences the warning.
  let sidebarOpen = $state(untrack(() => isDesktop));

  // Load data once on the client.
  $effect(() => {
    assets.load();
    profile.load();
  });

  $effect(() => {
    const mq = window.matchMedia(isDesktopMQ);
    const handler = (e: MediaQueryListEvent) => {
      isDesktop = e.matches;
      sidebarOpen = e.matches;
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  });



  function toggleSidebar() { sidebarOpen = !sidebarOpen; }
  function closeIfMobile() { if (!isDesktop) sidebarOpen = false; }

  // --- User menu ---
  let menuOpen = $state(false);
  let menuRef = $state<HTMLDivElement | null>(null);

  function toggleMenu() { menuOpen = !menuOpen; }
  function closeMenu() { menuOpen = false; }

  function signOut() {
    menuOpen = false;
    if (confirm('Sign out? (Demo — authentication is not configured.)')) {
      // Wire real logout here.
    }
  }

  // Attach global listeners only while the menu is open.
  $effect(() => {
    if (!menuOpen) return;

    function onDocClick(e: MouseEvent) {
      if (menuRef && !menuRef.contains(e.target as Node)) menuOpen = false;
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') menuOpen = false;
    }

    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  });

  const navItems = [
    { href: '/', label: 'Dashboard', icon: 'dashboard' },
    { href: '/assets', label: 'Assets', icon: 'assets' },
    { href: '/reports', label: 'Reports', icon: 'reports' },
    { href: '/settings', label: 'Settings', icon: 'settings' }
  ] as const;

  function isActive(href: string) {
    const p = page.url.pathname;
    if (href === '/') return p === '/';
    return p === href || p.startsWith(href + '/');
  }

  const title = $derived.by(() => {
    const p = page.url.pathname;
    if (p === '/') return 'Dashboard';
    if (p.startsWith('/assets')) return 'Assets';
    if (p.startsWith('/reports')) return 'Reports';
    if (p.startsWith('/settings')) return 'Settings';
    return 'IT Asset Management';
  });

  const initial = $derived(profile.profile.name.charAt(0).toUpperCase() || 'A');
</script>

<div class="flex h-screen bg-gray-50 overflow-hidden">
  {#if sidebarOpen && !isDesktop}
    <div
      class="fixed inset-0 z-30 bg-black/50"
      onclick={() => (sidebarOpen = false)}
      role="presentation"
    ></div>
  {/if}

  <aside
    class="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-200 {sidebarOpen
      ? 'translate-x-0'
      : '-translate-x-full'}"
  >
    <div class="p-6 flex items-center gap-2">
      <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
        </svg>
      </div>
      <span class="text-xl font-bold text-gray-800">AssetHub</span>
    </div>

    <nav class="flex-1 px-3 space-y-1 overflow-y-auto">
      {#each navItems as item}
        <a
          href={item.href}
          onclick={closeIfMobile}
          class="flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors {isActive(item.href)
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-gray-700 hover:bg-gray-100'}"
        >
          {#if item.icon === 'dashboard'}
            <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
            </svg>
          {:else if item.icon === 'assets'}
            <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
            </svg>
          {:else if item.icon === 'reports'}
            <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          {:else if item.icon === 'settings'}
            <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          {/if}
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>

    <div class="p-4 border-t border-gray-200">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
          {initial}
        </div>
        <div class="min-w-0">
          <p class="text-sm font-medium text-gray-800 truncate">{profile.profile.name}</p>
          <p class="text-xs text-gray-500 truncate">{profile.profile.role}</p>
        </div>
      </div>
    </div>
  </aside>

  <div
    class="flex-1 flex flex-col min-w-0 transition-[margin] duration-200 {sidebarOpen
      ? 'lg:ml-64'
      : 'lg:ml-0'}"
  >
    <header class="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <button
          type="button"
          class="text-gray-500 hover:text-gray-800 shrink-0 p-1 rounded hover:bg-gray-100"
          onclick={toggleSidebar}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={sidebarOpen}
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
        </button>
        <h1 class="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 truncate">{title}</h1>
      </div>

      <div class="flex items-center gap-2 sm:gap-3 shrink-0">
        <a
          href="/assets"
          class="hidden sm:inline-flex items-center px-3 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
        >
          Manage Assets
        </a>

        <!-- User menu -->
        <div class="relative" bind:this={menuRef}>
          <button
            type="button"
            onclick={toggleMenu}
            class="flex items-center gap-1.5 p-1 sm:pr-2 rounded-full hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open user menu"
          >
            <span
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm sm:text-base shrink-0"
            >
              {initial}
            </span>
            <svg
              class="w-4 h-4 text-gray-400 hidden sm:block transition-transform {menuOpen ? 'rotate-180' : ''}"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </button>

          {#if menuOpen}
            <div
              class="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50"
              role="menu"
              aria-orientation="vertical"
            >
              <div class="px-4 py-3 border-b border-gray-100">
                <p class="text-sm font-semibold text-gray-800 truncate">{profile.profile.name}</p>
                <p class="text-xs text-gray-500 truncate">{profile.profile.email}</p>
              </div>

              <a
                href="/settings"
                onclick={closeMenu}
                role="menuitem"
                class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                Profile
              </a>

              <a
                href="/settings"
                onclick={closeMenu}
                role="menuitem"
                class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                Settings
              </a>

              <div class="border-t border-gray-100 my-1"></div>

              <button
                type="button"
                onclick={signOut}
                role="menuitem"
                class="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                </svg>
                Sign out
              </button>
            </div>
          {/if}
        </div>
      </div>
    </header>

    <main class="flex-1 overflow-y-auto p-4 lg:p-6">
      {@render children()}
    </main>
  </div>
</div>