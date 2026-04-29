import { Injectable } from '@angular/core';

type ToastKind = 'success' | 'warn' | 'err' | 'info';

@Injectable({ providedIn: 'root' })
export class ToastService {
  show(kind: ToastKind, ttl: string, msg: string = ''): void {
    const colors: Record<ToastKind, string> = {
      success: 'var(--cv-success)',
      warn: 'var(--cv-warning)',
      err: 'var(--cv-danger)',
      info: 'var(--cv-primary)',
    };
    const c = colors[kind] || 'var(--cv-primary)';
    let host = document.getElementById('toasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toasts';
      host.className = 'toasts';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.style.setProperty('--c', c);
    el.innerHTML =
      `<div class="ic"></div>` +
      `<div style="flex:1"><div class="ttl">${ttl}</div>` +
      (msg ? `<div class="msg">${msg}</div>` : '') +
      `</div><span class="x">✕</span>`;
    host.appendChild(el);
    const close = () => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector('.x')!.addEventListener('click', close);
    setTimeout(close, 4500);
  }
}
