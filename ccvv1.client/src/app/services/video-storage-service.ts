import { Service } from '@angular/core';
import { VideoDetails } from '../model/video-details';
import { httpResource, HttpResourceRef } from '@angular/common/http';

@Service()
export class VideoStorageService {
  private nullVideo: VideoDetails = {
    eventId: 'not-available',
    startDateTime: new Date(),
    duration: 0,
    cameraName: 'not-found',
    detectedObjects: [],
    zoneNames: [],
    thumbnailUrl: '',
    previewUrl: ''
  };

  private videos: HttpResourceRef<VideoDetails[] | undefined> = httpResource<VideoDetails[]>(() => `/api/videos`)

  public getNullVideo(): VideoDetails {
    return this.nullVideo;
  }

  getVideoList(day: Date): VideoDetails[] {
    return this.videos.value() ?? [];
  }

  getVideoDetails(id: string): VideoDetails | undefined {
    return this.videos.value()?.find(vid => id === vid.eventId);
  }

  getVideoUrl(id: string): string | null {

    return null;
  }
}
