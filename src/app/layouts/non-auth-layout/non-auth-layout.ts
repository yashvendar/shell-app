import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AppSidebar, type SidebarMenuItem, type SidebarMode } from '../../components/app-sidebar/app-sidebar';


@Component({
  selector: 'app-non-auth-layout',
  imports: [RouterOutlet, RouterLink, AppSidebar],
  templateUrl: './non-auth-layout.html',
  styleUrl: './non-auth-layout.scss'
})
export class NonAuthLayout {
  private readonly destroyRef = inject(DestroyRef);
  private resizeCleanup: (() => void) | null = null;

  protected readonly sidebarMode = signal<SidebarMode>('hidden');
  protected readonly isResizing = signal(false);

  protected readonly menuItems: SidebarMenuItem[] = [
    { id: 'home', label: 'Home', route: '/home' },
    {
      id: 'reports',
      label: 'Reports',
      children: [
        {
          id: 'reports-sales',
          label: 'Sales',
          children: [
            {
              id: 'reports-sales-region',
              label: 'By Region',
              children: [
                {
                  id: 'reports-sales-region-apac',
                  label: 'APAC',
                  children: [
                    {
                      id: 'reports-sales-region-apac-q1',
                      label: 'Lorem ipsum dolor sit amet, consectetur adipisicing elit. Dignissimos iure reprehenderit in? Illum pariatur perferendis suscipit cumque quibusdam et itaque asperiores ea unde, error corporis excepturi rem nisi vel neque.',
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
          children: [
            {
              id: 'reports-inventory-warehouses',
              label: 'Warehouses',
              children: [
                {
                  id: 'reports-inventory-warehouses-west',
                  label: 'West',
                  children: [
                    {
                      id: 'reports-inventory-warehouses-west-lowstock',
                      label: 'Low Stock',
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
      children: [
        {
          id: 'settings-profile',
          label: 'Profile',
          children: [
            {
              id: 'settings-profile-security',
              label: 'Security',
              children: [
                {
                  id: 'settings-profile-security-sessions',
                  label: 'Sessions',
                  children: [
                    {
                      id: 'settings-profile-security-sessions-devices',
                      label: 'Devices',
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
          children: [
            {
              id: 'settings-billing-plans',
              label: 'Plans',
              children: [
                {
                  id: 'settings-billing-plans-enterprise',
                  label: 'Enterprise',
                  children: [
                    {
                      id: 'settings-billing-plans-enterprise-invoices',
                      label: 'Invoices',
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
    this.sidebarMode.set(mode === 'hidden' ? 'collapsed' : 'hidden');
  }

  protected toggleSidebarExpand() {
    const mode = this.sidebarMode();
    if (mode === 'hidden') {
      this.sidebarMode.set('expanded');
      this.ensureExpandedWidthInRange();
      return;
    }
    this.sidebarMode.set(mode === 'expanded' ? 'collapsed' : 'expanded');
    if (this.sidebarMode() === 'expanded') this.ensureExpandedWidthInRange();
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

