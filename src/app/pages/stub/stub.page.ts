import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-stub-page',
  templateUrl: './stub.page.html',
  styleUrl: './stub.page.scss'
})
export class StubPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly title = computed(() => (this.route.snapshot.data['title'] as string) ?? 'Page');
}

