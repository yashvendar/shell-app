import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

export type TopbarSearchItem = { id: string; labelPath: string; route: string };

@Component({
  selector: 'app-topbar',
  imports: [RouterLink],
  templateUrl: './app-topbar.html',
  styleUrl: './app-topbar.scss'
})
export class AppTopbar {
  @Input() title = 'Shell App';

  @Input({ required: true }) sidebarVisible!: boolean;

  @Input({ required: true }) searchQuery!: string;
  @Input() searchOpen = false;
  @Input() searchActiveIndex = 0;
  @Input() searchResults: TopbarSearchItem[] = [];

  @Output() toggleSidebar = new EventEmitter<void>();

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() searchFocus = new EventEmitter<void>();
  @Output() searchBlur = new EventEmitter<void>();
  @Output() searchKeydown = new EventEmitter<KeyboardEvent>();

  @Output() selectSearchResult = new EventEmitter<string>(); // route

  protected onInput(ev: Event) {
    const target = ev.target as HTMLInputElement | null;
    this.searchQueryChange.emit((target?.value ?? '').toString());
  }
}

