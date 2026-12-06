import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostImageGallery } from './post-image-gallery/post-image-gallery';
import { SharePostDialog } from '../../post-detail/share-post-dialog/share-post-dialog';
import { finalize } from 'rxjs';
import { MenuModule } from '@openng/optimus-ui/menu';
import { AuthService } from '@app/services/auth/auth.service';
import { TimeAgoPipe, TruncatePipe } from '@app/pipes';

@Component({
  imports: [DatePipe, PostImageGallery, MenuModule, TimeAgoPipe, RouterLink, TruncatePipe, SharePostDialog],
  selector: 'app-post-card',
  styleUrl: './post-card.scss',
  templateUrl: './post-card.html',
})
export class PostCard {
  private readonly auth = inject(AuthService);

  readonly post = input.required<any>();
  readonly showAuthor = input<boolean>(true);
  readonly likeToggled = output<any>();
  readonly saveToggled = output<any>();
  readonly deleteRequested = output<any>();
  readonly popping = signal(false);
  readonly shareVisible = signal(false);

  readonly particles = [0, 60, 120, 180, 240, 300];

  readonly isOwner = computed(
    () => this.auth.currentUser()?.username === this.post().author.username,
  );

  readonly isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');

  readonly menuItems: any[] = [
    {
      label: 'Eliminar publicación',
      icon: 'pi pi-trash',
      command: () => {
        this.onClickMenu();
      },
    },
  ];

  onClickMenu() {
    this.deleteRequested.emit(this.post());
  }

  onLikeClick() {
    this.popping.set(!this.post().likedByMe);
    this.likeToggled.emit(this.post());
  }

  onSaveClick() {
    this.saveToggled.emit(this.post());
  }
}
