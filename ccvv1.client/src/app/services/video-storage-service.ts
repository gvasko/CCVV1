import { computed, Service, Signal, signal } from '@angular/core';
import { VideoDetails } from '../model/video-details';
import { httpResource, HttpResourceRef } from '@angular/common/http';

@Service()
export class VideoStorageReactiveService {

  private videoDetailsListResource: HttpResourceRef<VideoDetails[] | undefined> = httpResource<VideoDetails[]>(() => `/api/videos`);

  private selectedEventId = signal<string | null>(null);
  private videoUrlResource: HttpResourceRef<string | null | undefined> = httpResource<string | null>(() => {
    const eventId = this.selectedEventId();
    return eventId ? `/api/videos/${eventId}/url` : undefined;
  });
  private selectedVideoDetails: Signal<VideoDetails> = computed<VideoDetails>(() => {
    const videoList = this.videoDetailsListResource.value();
    const selectedEventId = this.selectedEventId();

    if (!videoList || !selectedEventId) {
      return this.getNullVideo();
    }

    return videoList?.find(vid => selectedEventId === vid.eventId) ?? this.getNullVideo();
  })



  public getNullVideo(): VideoDetails {
    return {
      eventId: 'not-available',
      startDateTime: new Date(),
      duration: 0,
      cameraName: 'not-found',
      detectedObjects: [],
      zoneNames: [],
      thumbnailUrl: '',
      previewUrl: ''
    };
  }

  setSelectedEventId(eventId: string | null) {
    this.selectedEventId.set(eventId);
  }

  public videoList = this.videoDetailsListResource.value;
  public isLoadingVideoList = this.videoDetailsListResource.isLoading;
  public videoListError = this.videoDetailsListResource.error;

  public videoUrl = this.videoUrlResource.value;
  public isLoadingVideoUrl = this.videoUrlResource.isLoading;
  public videoUrlError = this.videoUrlResource.error;

  public selectedVideo = this.selectedVideoDetails;

  public getVideoDetails(eventId: string): VideoDetails {
    if (!this.videoList()) {
      return this.getNullVideo();
    }

    return this.videoList()?.find(vid => eventId === vid.eventId) ?? this.getNullVideo();
  }

}
