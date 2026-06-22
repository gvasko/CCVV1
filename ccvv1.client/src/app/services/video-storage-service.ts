import { computed, effect, Service, Signal, signal } from '@angular/core';
import { VideoDetails } from '../model/video-details';
import { httpResource, HttpResourceRef } from '@angular/common/http';
import { VideoDetailsPage } from '../model/video-details-page';

@Service()
export class VideoStorageReactiveService {

  private currentToken = signal<string | null>(null);
  private accumulatedVideos = signal<VideoDetails[]>([]);
  private videoPageResource = httpResource<VideoDetailsPage>(() => {
    const token = this.currentToken();
    const baseUrl = '/api/videos?pageSize=30';
    return token ? `${baseUrl}&continuationToken=${encodeURIComponent(token)}` : baseUrl;
  });

  private selectedEventId = signal<string | null>(null);
  private videoUrlResource: HttpResourceRef<string | null | undefined> = httpResource<string | null>(() => {
    const eventId = this.selectedEventId();
    return eventId ? `/api/videos/${eventId}/url` : undefined;
  });
  private selectedVideoDetails: Signal<VideoDetails> = computed<VideoDetails>(() => {
    const videoList = this.videoList();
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

  public videoList = computed(() => this.accumulatedVideos());
  public hasMore = computed(() => this.videoPageResource.value()?.nextContinuationToken !== null);
  public isLoadingVideoList = computed(() => this.videoPageResource.isLoading());
  public videoListError = computed(() => this.videoPageResource.error());


  public videoUrl = this.videoUrlResource.value;
  public isLoadingVideoUrl = this.videoUrlResource.isLoading;
  public videoUrlError = this.videoUrlResource.error;

  public selectedVideo = this.selectedVideoDetails;
  constructor() {
    effect(() => {
      const apiResult = this.videoPageResource.value();
      if (apiResult?.videoDetailsList) {
        this.accumulatedVideos.update(existing => [...existing, ...apiResult.videoDetailsList ?? []]);
      }
    });
  }


  public getVideoDetails(eventId: string): VideoDetails {
    if (!this.videoList()) {
      return this.getNullVideo();
    }

    return this.videoList()?.find(vid => eventId === vid.eventId) ?? this.getNullVideo();
  }

  public loadMore(): void {
    const nextToken = this.videoPageResource.value()?.nextContinuationToken;
    if (nextToken) {
      this.currentToken.set(nextToken);
    }
  }
}
