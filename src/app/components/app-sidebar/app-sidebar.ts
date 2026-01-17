import { NgClass, NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { AppTheme } from '../../services/theme.service';

export type SidebarMode = 'hidden' | 'collapsed' | 'expanded';

export type SidebarMenuItem = {
  id: string;
  label: string;
  route?: string;
  iconUrl?: string;
  children?: SidebarMenuItem[];
};

@Component({
  selector: 'app-sidebar',
  imports: [NgClass, NgTemplateOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-sidebar.html',
  styleUrl: './app-sidebar.scss'
})
export class AppSidebar {
  @Input({ required: true }) mode!: SidebarMode;
  @Input({ required: true }) widthPx!: number;
  @Input() isResizing = false;

  @Input() items: SidebarMenuItem[] = [];

  @Input() theme: AppTheme = 'light';

  @Output() resizeStart = new EventEmitter<PointerEvent>();
  @Output() toggleTheme = new EventEmitter<void>();
  @Output() toggleExpandCollapse = new EventEmitter<void>();

  protected readonly openById = new Map<string, boolean>();

  private readonly activeFlyoutId = signal<string | null>(null);
  protected readonly flyoutPos = signal<{ top: number; left: number }>({ top: 0, left: 0 });
  private readonly flyoutHovering = signal(false);
  private flyoutCloseTimer: number | null = null;

  protected readonly activeFlyoutItem = computed(() => {
    const id = this.activeFlyoutId();
    if (!id) return null;
    const find = (items: SidebarMenuItem[]): SidebarMenuItem | null => {
      for (const it of items) {
        if (it.id === id) return it;
        if (it.children?.length) {
          const hit = find(it.children);
          if (hit) return hit;
        }
      }
      return null;
    };
    return find(this.items);
  });

  protected get isHidden() {
    return this.mode === 'hidden';
  }

  protected get isCollapsed() {
    return this.mode === 'collapsed';
  }

  protected get isExpanded() {
    return this.mode === 'expanded';
  }

  protected isOpen(id: string) {
    return this.openById.get(id) ?? false;
  }

  protected toggleOpen(id: string) {
    this.openById.set(id, !this.isOpen(id));
  }

  protected initial(label: string) {
    return (label?.trim()?.[0] ?? '?').toUpperCase();
  }

  protected onCollapsedItemEnter(item: SidebarMenuItem, ev: MouseEvent) {
    if (!this.isCollapsed || !item.children?.length) return;

    this.flyoutCloseTimer && window.clearTimeout(this.flyoutCloseTimer);
    this.flyoutCloseTimer = null;

    const el = ev.currentTarget as HTMLElement | null;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    this.activeFlyoutId.set(item.id);
    this.flyoutPos.set({ top: rect.top - 4, left: rect.right + 8 });
  }

  protected scheduleFlyoutClose() {
    this.flyoutCloseTimer && window.clearTimeout(this.flyoutCloseTimer);
    this.flyoutCloseTimer = window.setTimeout(() => {
      if (!this.flyoutHovering()) this.activeFlyoutId.set(null);
    }, 450);
  }

  protected setFlyoutHovering(hovering: boolean) {
    this.flyoutHovering.set(hovering);
    if (!hovering) this.scheduleFlyoutClose();
  }

  protected onResizePointerDown(ev: PointerEvent) {
    this.resizeStart.emit(ev);
  }

  protected onToggleTheme() {
    this.toggleTheme.emit();
  }

  protected onToggleExpandCollapse() {
    this.toggleExpandCollapse.emit();
  }
}

