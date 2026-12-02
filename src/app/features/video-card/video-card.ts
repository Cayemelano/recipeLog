import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RecipeVideo } from '../../core/models/recipe-video.model';
import { RecipeVideoService } from '../../core/services/recipe-video.service';
import { buildThumbnailUrl } from '../../core/utils/video-embed.util';
import { EmbedPlayer } from '../../shared/embed-player/embed-player';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';

@Component({
  selector: 'app-video-card',
  imports: [EmbedPlayer, CompactNumberPipe],
  templateUrl: './video-card.html',
  styleUrl: './video-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoCard {
  private readonly videoService = inject(RecipeVideoService);

  readonly video = input.required<RecipeVideo>();
  readonly playing = input(false);

  readonly play = output<void>();
  readonly expand = output<void>();

  protected readonly thumbnail = computed(() => buildThumbnailUrl(this.video()));
  protected readonly liked = computed(() => this.videoService.isLiked(this.video().id));

  protected toggleLike(): void {
    this.videoService.toggleLike(this.video().id);
  }
}
