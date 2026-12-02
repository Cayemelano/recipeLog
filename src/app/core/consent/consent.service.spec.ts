import { TestBed } from '@angular/core/testing';
import { ConsentService } from './consent.service';

describe('ConsentService', () => {
  beforeEach(() => localStorage.clear());

  const create = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(ConsentService);
  };

  it('starts pending and shows the banner', () => {
    const consent = create();
    expect(consent.status()).toBe('pending');
    expect(consent.bannerVisible()).toBe(true);
    expect(consent.videosAllowed()).toBe(false);
  });

  it('remembers acceptance across reloads', () => {
    create().accept();
    const consent = create();
    expect(consent.videosAllowed()).toBe(true);
    expect(consent.bannerVisible()).toBe(false);
  });

  it('can be reopened and changed', () => {
    const consent = create();
    consent.accept();
    consent.reopen();
    expect(consent.bannerVisible()).toBe(true);
    consent.reject();
    expect(consent.videosAllowed()).toBe(false);
    expect(consent.bannerVisible()).toBe(false);
  });

  it('asks again when the stored policy version is outdated', () => {
    localStorage.setItem('recipeslog.consent', JSON.stringify({ status: 'accepted', version: 0 }));
    expect(create().status()).toBe('pending');
  });
});
