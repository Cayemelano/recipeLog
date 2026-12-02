import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RecipeVideoService } from '../../core/services/recipe-video.service';
import { VideoFeed } from '../video-feed/video-feed';

@Component({
  selector: 'app-home',
  imports: [VideoFeed],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly videos = inject(RecipeVideoService).videos;
}
