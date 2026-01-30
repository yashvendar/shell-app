import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AppSidebar, type SidebarMenuItem, type SidebarMode } from '../../components/app-sidebar/app-sidebar';
import { AppTopbar } from '../../components/app-topbar/app-topbar';
import { ThemeService } from '../../services/theme.service';


@Component({
  selector: 'app-non-auth-layout',
  imports: [RouterOutlet, AppSidebar, AppTopbar],
  templateUrl: './non-auth-layout.html',
  styleUrl: './non-auth-layout.scss'
})
export class NonAuthLayout {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  protected readonly theme = inject(ThemeService);
  private resizeCleanup: (() => void) | null = null;

  protected readonly sidebarMode = signal<SidebarMode>('hidden');
  protected readonly isResizing = signal(false);

  protected readonly menuItems: SidebarMenuItem[] = [
    { id: 'home', label: 'Home', route: '/home', iconUrl: '/icons/home.svg' },
    {
      id: 'reports',
      label: 'Reports',
      iconUrl: '/icons/folder.svg',
      children: [
        {
          id: 'reports-sales',
          label: 'Sales',
          iconUrl: '/icons/folder.svg',
          children: [
            {
              id: 'reports-sales-region',
              label: 'By Region',
              iconUrl: '/icons/folder.svg',
              children: [
                {
                  id: 'reports-sales-region-apac',
                  label: 'APAC',
                  iconUrl: '/icons/folder.svg',
                  children: [
                    {
                      id: 'reports-sales-region-apac-q1',
                      label: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Dignissimos iure reprehenderit in? Illum pariatur perferendis suscipit cumque quibusdam et itaque asperiores ea unde, error corporis excepturi rem nisi vel neque.',
                      iconUrl: '/icons/file.svg',
                      route: '/reports/sales'
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'reports-inventory',
          label: 'Inventory',
          iconUrl: '/icons/folder.svg',
          children: [
            {
              id: 'reports-inventory-warehouses',
              label: 'Warehouses',
              iconUrl: '/icons/folder.svg',
              children: [
                {
                  id: 'reports-inventory-warehouses-west',
                  label: 'West',
                  iconUrl: '/icons/folder.svg',
                  children: [
                    {
                      id: 'reports-inventory-warehouses-west-lowstock',
                      label: 'Low Stock',
                      iconUrl: '/icons/file.svg',
                      route: '/reports/inventory'
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'settings',
      label: 'Settings',
      iconUrl: '/icons/folder.svg',
      children: [
        {
          id: 'settings-profile',
          label: 'Profile',
          iconUrl: '/icons/folder.svg',
          children: [
            {
              id: 'settings-profile-security',
              label: 'Security',
              iconUrl: '/icons/folder.svg',
              children: [
                {
                  id: 'settings-profile-security-sessions',
                  label: 'Sessions',
                  iconUrl: '/icons/folder.svg',
                  children: [
                    {
                      id: 'settings-profile-security-sessions-devices',
                      label: 'Devices',
                      iconUrl: '/icons/file.svg',
                      route: '/settings/profile'
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: 'settings-billing',
          label: 'Billing',
          iconUrl: '/icons/folder.svg',
          children: [
            {
              id: 'settings-billing-plans',
              label: 'Plans',
              iconUrl: '/icons/folder.svg',
              children: [
                {
                  id: 'settings-billing-plans-enterprise',
                  label: 'Enterprise',
                  iconUrl: '/icons/folder.svg',
                  children: [
                    {
                      id: 'settings-billing-plans-enterprise-invoices',
                      label: 'Invoices',
                      iconUrl: '/icons/file.svg',
                      route: '/settings/billing'
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ];

  // ---- Global search (search leaf routes) ----
  protected readonly searchQuery = signal('');
  protected readonly searchOpen = signal(false);
  protected readonly searchActiveIndex = signal(0);

  private readonly menuLeaves = computed(() => {
    const out: Array<{ id: string; labelPath: string; route: string }> = [];

    const walk = (items: SidebarMenuItem[], prefix: string[]) => {
      for (const it of items) {
        const nextPrefix = [...prefix, it.label];
        if (it.children?.length) {
          walk(it.children, nextPrefix);
        } else if (it.route) {
          out.push({ id: it.id, labelPath: nextPrefix.join(' / '), route: it.route });
        }
      }
    };

    walk(this.menuItems, []);
    return out;
  });

  protected readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return [];
    return this.menuLeaves()
      .filter((x) => x.labelPath.toLowerCase().includes(q))
      .slice(0, 8);
  });

  protected onSearchFocus() {
    this.searchOpen.set(true);
    this.searchActiveIndex.set(0);
  }

  protected onSearchBlur() {
    // Delay close so clicks can register.
    window.setTimeout(() => this.searchOpen.set(false), 120);
  }

  protected onSearchKeyDown(ev: KeyboardEvent) {
    const results = this.searchResults();
    if (ev.key === 'Escape') {
      this.searchOpen.set(false);
      return;
    }
    if (!results.length) return;

    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.searchActiveIndex.set((this.searchActiveIndex() + 1) % results.length);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.searchActiveIndex.set((this.searchActiveIndex() - 1 + results.length) % results.length);
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      const hit = results[this.searchActiveIndex()] ?? results[0];
      if (hit) this.navigateTo(hit.route);
    }
  }

  protected navigateTo(route: string) {
    this.router.navigateByUrl(route);
    this.searchOpen.set(false);
  }

  private readonly collapsedWidth = 64;
  private readonly expandedMinWidth = 220;
  private readonly expandedDefaultWidth = 280;

  protected readonly expandedWidth = signal<number>(this.expandedDefaultWidth);

  protected readonly sidebarWidth = computed(() => {
    const mode = this.sidebarMode();
    if (mode === 'hidden') return 0;
    if (mode === 'collapsed') return this.collapsedWidth;
    return this.expandedWidth();
  });

  protected readonly isSidebarVisible = computed(() => this.sidebarMode() !== 'hidden');
  protected readonly isSidebarCollapsed = computed(() => this.sidebarMode() === 'collapsed');
  protected readonly isSidebarExpanded = computed(() => this.sidebarMode() === 'expanded');

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.resizeCleanup?.();
      this.resizeCleanup = null;
    });
  }

  protected toggleSidebarVisible() {
    const mode = this.sidebarMode();
    // Always open in expanded mode when showing from hidden state
    if (mode === 'hidden') {
      this.sidebarMode.set('expanded');
      this.ensureExpandedWidthInRange();
    } else {
      this.sidebarMode.set('hidden');
    }
  }

  protected toggleSidebarExpand() {
    const mode = this.sidebarMode();
    if (mode === 'hidden') {
      this.sidebarMode.set('expanded');
      this.ensureExpandedWidthInRange();
      return;
    }
    // On mobile, don't allow collapsing
    if (this.isMobile()) {
      return;
    }
    this.sidebarMode.set(mode === 'expanded' ? 'collapsed' : 'expanded');
    if (this.sidebarMode() === 'expanded') this.ensureExpandedWidthInRange();
  }

  private isMobile(): boolean {
    return window.innerWidth <= 768;
  }


  private ensureExpandedWidthInRange() {
    const maxWidth = Math.floor(window.innerWidth * 0.6);
    const next = Math.max(this.expandedMinWidth, Math.min(maxWidth, this.expandedWidth()));
    this.expandedWidth.set(next);
  }

  protected startResize(ev: PointerEvent) {
    if (this.sidebarMode() !== 'expanded') return;

    ev.preventDefault();
    ev.stopPropagation();

    // Clean up any previous drag.
    this.resizeCleanup?.();
    this.isResizing.set(true);

    const startX = ev.clientX;
    const startWidth = this.expandedWidth();

    const prevUserSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const onMove = (moveEv: PointerEvent) => {
      const maxWidth = Math.floor(window.innerWidth * 0.6);
      const next = startWidth + (moveEv.clientX - startX);
      const clamped = Math.max(this.expandedMinWidth, Math.min(maxWidth, next));
      this.expandedWidth.set(clamped);
    };

    const onUp = () => {
      this.resizeCleanup?.();
      this.resizeCleanup = null;
      this.isResizing.set(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, { once: true });

    this.resizeCleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.userSelect = prevUserSelect;
      document.body.style.cursor = prevCursor;
    };
  }
}

