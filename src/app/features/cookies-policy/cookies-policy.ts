import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConsentService } from '../../core/consent/consent.service';

@Component({
  selector: 'app-cookies-policy',
  templateUrl: './cookies-policy.html',
  styleUrl: './cookies-policy.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookiesPolicy {
  protected readonly consent = inject(ConsentService);
}
