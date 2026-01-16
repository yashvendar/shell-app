import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AppSidebar, type SidebarMode } from '../../components/app-sidebar/app-sidebar';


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

