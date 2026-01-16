import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export type SidebarMode = 'hidden' | 'collapsed' | 'expanded';

@Component({
  selector: 'app-sidebar',
  imports: [NgClass, RouterLink, RouterLinkActive],
  templateUrl: './app-sidebar.html',
  styleUrl: './app-sidebar.scss'
})
export class AppSidebar {
  @Input({ required: true }) mode!: SidebarMode;
  @Input({ required: true }) widthPx!: number;
  @Input() isResizing = false;

  @Output() resizeStart = new EventEmitter<PointerEvent>();

  protected get isHidden() {
    return this.mode === 'hidden';
  }

  protected get isCollapsed() {
    return this.mode === 'collapsed';
  }

  protected get isExpanded() {
    return this.mode === 'expanded';
  }

  protected onResizePointerDown(ev: PointerEvent) {
    this.resizeStart.emit(ev);
  }
}

