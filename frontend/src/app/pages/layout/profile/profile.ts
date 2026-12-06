import { Component, computed, inject, signal } from '@angular/core';
import { UserService } from '@app/services';
import { AuthService } from '@app/services/auth/auth.service';
import { ConfirmationService, MessageService } from '@openng/optimus-ui/api';
import { ConfirmDialogModule } from '@openng/optimus-ui/confirmdialog';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { finalize, forkJoin } from 'rxjs';
import { PostCard } from '../feed/post-card/post-card';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '@app/services/post/post.service';
import { ToastModule } from '@openng/optimus-ui/toast';
import { ButtonModule } from '@openng/optimus-ui/button';
import { EditProfile } from './edit-profile/edit-profile';

@Component({
  imports: [ConfirmDialogModule, SkeletonModule, PostCard, ToastModule, ButtonModule, EditProfile],
  selector: 'app-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
  providers: [ConfirmationService, MessageService],
})
export class Profile {
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);

  private readonly auth = inject(AuthService);

  private readonly messageService = inject(MessageService);

  private readonly usersService = inject(UserService);
  private readonly postsService = inject(PostService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly pendingLikes = new Set<string>();
  private readonly pendingSaves = new Set<string>();
  readonly username = signal<string>('');
  readonly profile = signal<any | null>(null);
  readonly posts = signal<any[]>([]);
  readonly savedPosts = signal<any[]>([]);
  readonly activeTab = signal<'posts' | 'saved'>('posts');
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly editVisible = signal(false);
  readonly isOwn = computed(() => this.auth.currentUser()?.username === this.username());

  ngOnInit() {
    const username = this._route.snapshot.paramMap.get('username')!;
    this.username.set(username);
    this.load(username);
  }

  private load(username: string) {
    this.loading.set(true);
    this.notFound.set(false);
    const requests: any = { profile: this.usersService.getProfile(username) };
    if (this.auth.currentUser()?.username === username) {
      requests.saved = this.postsService.getSaved();
    }
    forkJoin(requests)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ profile, saved }: any) => {
          this.profile.set(profile);
          this.posts.set(profile.posts ?? []);
          this.savedPosts.set(saved ?? []);
          this.username.set(profile.username);
        },
        error: () => this.notFound.set(true),
      });
  }

  setTab(tab: 'posts' | 'saved') {
    this.activeTab.set(tab);
  }

  onLikeToggled(post: any) {
    if (this.pendingLikes.has(post._id)) return;
    this.pendingLikes.add(post._id);
    const wasLiked = post.likedByMe;
    this.patchPost(post._id, {
      likedByMe: !wasLiked,
      likesCount: post.likesCount + (wasLiked ? -1 : 1),
    });
    const request$ = wasLiked ? this.postsService.unlike(post._id) : this.postsService.like(post._id);
    request$.pipe(finalize(() => this.pendingLikes.delete(post._id))).subscribe({
      next: (res) => this.patchPost(post._id, res),
      error: () => this.patchPost(post._id, { likedByMe: wasLiked, likesCount: post.likesCount }),
    });
  }

  onDeleteRequested(post: any) {
    this.confirmation.confirm({
      header: 'Eliminar publicación',
      message: '¿Seguro que querés eliminar esta publicación? No se puede deshacer.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () =>
        this.postsService.delete(post._id).subscribe({
          next: () => {
            this.posts.update((list) => list.filter((p) => p._id !== post._id));
            this.messageService.add({
              severity: 'success',
              summary: 'Publicacion eliminada correctamente',
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error al eliminar la publicacion',
            });
          },
        }),
    });
  }

  onSaveToggled(post: any) {
    if (this.pendingSaves.has(post._id)) return;
    this.pendingSaves.add(post._id);
    const wasSaved = post.savedByMe;
    this.patchPost(post._id, { savedByMe: !wasSaved });
    const request$ = wasSaved ? this.postsService.unsave(post._id) : this.postsService.save(post._id);
    request$.pipe(finalize(() => this.pendingSaves.delete(post._id))).subscribe({
      next: (res) => {
        this.patchPost(post._id, res);
        if (wasSaved) {
          this.savedPosts.update((list) => list.filter((p) => p._id !== post._id));
        } else {
          const exists = this.savedPosts().some((p) => p._id === post._id);
          if (!exists) this.savedPosts.update((list) => [{ ...post, ...res }, ...list]);
        }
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

  private patchPost(id: string, changes: Partial<any>) {
    const patch = (list: any[]) => list.map((p) => (p._id === id || p.id === id ? { ...p, ...changes } : p));
    this.posts.update(patch);
    this.savedPosts.update(patch);
  }

  protected openPost(post: any) {
    this._router.navigate(['/posts', post._id]);
  }

  onProfileSaved(user: any) {
    this.profile.update((p) => ({ ...(p ?? {}), ...user }));
    this.username.set(user.username);
    if (this._route.snapshot.paramMap.get('username') !== user.username) {
      this._router.navigate(['/', user.username], { replaceUrl: true });
    }
  }
}
