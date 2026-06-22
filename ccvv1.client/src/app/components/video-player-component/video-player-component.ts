import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VideoStorageReactiveService } from '../../services/video-storage-service';
import { VideoDetails } from '../../model/video-details';
import { UserInfoService } from '../../services/user-info-service';

@Component({
  selector: 'app-video-player-component',
  imports: [RouterLink],
  templateUrl: './video-player-component.html',
  styleUrl: './video-player-component.css',
})
export class VideoPlayerComponent implements OnInit {
  eventId: string | null = '';

  constructor(
    private route: ActivatedRoute,
    private videoStorage: VideoStorageReactiveService,
    private userInfoService: UserInfoService)
  {
  }

  ngOnInit() {
    this.eventId = this.route.snapshot.paramMap.get('eventId');
    this.videoStorage.setSelectedEventId(this.eventId);
  }

  isLoading(): boolean {
    return this.videoStorage.isLoadingVideoUrl();
  }

  videoUrl(): string {
    return this.videoStorage.videoUrl() ?? "";
  }

  error() {
    return this.videoStorage.videoUrlError();
  }

  videoDetails(): VideoDetails {
    return this.videoStorage.selectedVideo();
  }

  isLoadingUserInfo(): boolean {
    return this.userInfoService.isInitializing();
  }

  canViewVideos(): boolean {
    return this.userInfoService.canViewVideos();
  }

}
