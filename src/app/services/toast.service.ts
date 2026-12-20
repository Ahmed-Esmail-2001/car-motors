import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  kind: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);

  show(text: string, kind: 'success' | 'error' = 'success'): void {
    const id = Date.now();
    this.messages.set([...this.messages(), { id, text, kind }]);
    window.setTimeout(
      () => this.messages.set(this.messages().filter((item) => item.id !== id)),
      3200,
    );
  }

  dismiss(id: number): void {
    this.messages.set(this.messages().filter((item) => item.id !== id));
  }
}
