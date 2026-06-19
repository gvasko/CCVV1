import { TestBed } from '@angular/core/testing';

import { VideoStorageReactiveService } from './video-storage-service';

describe('VideoStorageService', () => {
  let service: VideoStorageReactiveService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VideoStorageReactiveService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
