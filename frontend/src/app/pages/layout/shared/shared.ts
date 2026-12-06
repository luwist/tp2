import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { ConfirmDialogModule } from '@openng/optimus-ui/confirmdialog';
import { ToastModule } from '@openng/optimus-ui/toast';
import { PostCard } from '../feed/post-card/post-card';
import { PostCardSkeleton } from '../feed/post-card-skeleton/post-card-skeleton';
import { TimeAgoPipe } from '@app/pipes';
import { PostService } from '@app/services/post/post.service';
import { ShareService } from '@app/services/share/share.service';

@Component({
  imports: [PostCard, PostCardSkeleton, ConfirmDialogModule, ToastModule, TimeAgoPipe, RouterLink],
  selector: 'app-shared',
  templateUrl: './shared.html',
  styleUrl: './shared.scss',
  providers: [ConfirmationService, MessageService],
})
export class Shared implements OnInit {
  private readonly router = inject(Router);
  private readonly shareService = inject(ShareService);
  private readonly postService = inject(PostService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);

  private readonly pendingLikes = new Set<string>();
  private readonly pendingSaves = new Set<string>();

  protected readonly shares = signal<any[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly loadFailed = signal(false);

  ngOnInit() {
    this.load();
  }

  private load() {
    this.isLoading.set(true);
    this.loadFailed.set(false);

    this.shareService
      .getReceived()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (shares) => this.shares.set(shares ?? []),
        error: () => this.loadFailed.set(true),
      });
  }

  protected openPost(post: any) {
    this.router.navigate(['/posts', post._id]);
  }

  protected onLikeToggled(post: any) {
    if (this.pendingLikes.has(post._id)) return;
    this.pendingLikes.add(post._id);

    const wasLiked = post.likedByMe;
    this.patchPost(post._id, {
      likedByMe: !wasLiked,
      likesCount: post.likesCount + (wasLiked ? -1 : 1),
    });

    const request$ = wasLiked ? this.postService.unlike(post._id) : this.postService.like(post._id);

    request$.pipe(finalize(() => this.pendingLikes.delete(post._id))).subscribe({
      next: (res) => this.patchPost(post._id, res),
      error: () => this.patchPost(post._id, { likedByMe: wasLiked, likesCount: post.likesCount }),
    });
  }

  protected onSaveToggled(post: any) {
    if (this.pendingSaves.has(post._id)) return;
    this.pendingSaves.add(post._id);

    const wasSaved = post.savedByMe;
    this.patchPost(post._id, { savedByMe: !wasSaved });

    const request$ = wasSaved ? this.postService.unsave(post._id) : this.postService.save(post._id);

    request$.pipe(finalize(() => this.pendingSaves.delete(post._id))).subscribe({
      next: (res) => {
        this.patchPost(post._id, res);
        this.messageService.add({
          severity: wasSaved ? 'error' : 'success',
          summary: wasSaved ? 'Publicación quitada de guardados' : 'Publicación guardada',
        });
      },
      error: () => {
        this.patchPost(post._id, { savedByMe: wasSaved });
        this.messageService.add({
          severity: 'error',
          summary: 'No se pudo actualizar el guardado',
        });
      },
    });
  }

  protected onDeleteRequested(post: any) {
    this.confirmation.confirm({
      header: 'Eliminar publicación',
      message: '¿Seguro que querés eliminar esta publicación? No se puede deshacer.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.postService.delete(post._id).subscribe({
          next: () => {
            this.shares.update((list) =>
              list.filter((share) => share.post?._id !== post._id),
            );
            this.messageService.add({
              severity: 'success',
              summary: 'Publicación eliminada correctamente',
            });
          },
          error: () =>
            this.messageService.add({
              severity: 'error',
              summary: 'Error al eliminar la publicación',
            }),
        }),
    });
  }

  private patchPost(id: string, changes: Partial<any>) {
    this.shares.update((list) =>
      list.map((share) =>
        share.post?._id === id ? { ...share, post: { ...share.post, ...changes } } : share,
      ),
    );
  }
}
