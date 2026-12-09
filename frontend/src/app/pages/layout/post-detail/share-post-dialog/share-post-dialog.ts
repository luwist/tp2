import { Component, computed, effect, inject, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from '@openng/optimus-ui/dialog';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { ButtonModule } from '@openng/optimus-ui/button';
import { MessageService } from '@openng/optimus-ui/api';
import { ShareService } from '@app/services/share/share.service';
import { UserService } from '@app/services';
import { CopyToClipboard } from '@app/directives';

@Component({
  imports: [FormsModule, DialogModule, InputTextModule, ButtonModule, CopyToClipboard],
  selector: 'app-share-post-dialog',
  templateUrl: './share-post-dialog.html',
  styleUrl: './share-post-dialog.scss',
})
export class SharePostDialog {
  readonly visible = model(false);
  readonly postId = input<string>('');
  readonly postTitle = input<string>('');
  readonly shared = output<any>();

  private readonly shareService = inject(ShareService);
  private readonly userService = inject(UserService);
  private readonly messageService = inject(MessageService);

  protected readonly users = signal<any[]>([]);
  protected readonly loading = signal(false);
  protected readonly sharing = signal(false);
  protected readonly search = signal('');
  protected readonly selectedUsername = signal<string | null>(null);

  protected readonly filteredUsers = computed(() => {
    const query = this.search().trim().toLowerCase();
    const list = this.users();

    if (!query) return list;

    return list.filter((user) =>
      `${user.firstName} ${user.lastName} ${user.username}`.toLowerCase().includes(query),
    );
  });

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.loadUsers();
      }
    });
  }

  private loadUsers() {
    this.loading.set(true);
    this.selectedUsername.set(null);
    this.search.set('');

    this.userService.getDirectory().subscribe({
      next: (users) => {
        this.users.set(users ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'No se pudieron cargar los usuarios',
        });
      },
    });
  }

  protected onSearch(value: string) {
    this.search.set(value);
  }

  protected select(username: string) {
    this.selectedUsername.set(username);
  }

  protected close() {
    this.visible.set(false);
  }

  protected readonly postLink = computed(
    () => `${window.location.origin}/posts/${this.postId()}`,
  );

  protected onLinkCopied() {
    this.messageService.add({ severity: 'success', summary: 'Enlace copiado' });
  }

  protected onCopyFailed() {
    this.messageService.add({ severity: 'error', summary: 'No se pudo copiar el enlace' });
  }

  protected confirm() {
    const toUsername = this.selectedUsername();

    if (!toUsername || this.sharing()) return;

    this.sharing.set(true);

    this.shareService.share(this.postId(), toUsername).subscribe({
      next: (share) => {
        this.sharing.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Publicación compartida',
        });
        this.shared.emit(share);
        this.close();
      },
      error: (error) => {
        this.sharing.set(false);
        this.messageService.add({
          severity: 'error',
          summary: error?.error?.message || 'No se pudo compartir la publicación',
        });
      },
    });
  }
}
