import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { VideoDetails } from '../../model/video-details';
import { VideoStorageReactiveService } from '../../services/video-storage-service';
import { VideoCardComponent } from '../video-card-component/video-card-component';
import { UserInfoService } from '../../services/user-info-service';

@Component({
  selector: 'app-video-browser-component',
  imports: [CommonModule, VideoCardComponent],
  templateUrl: './video-browser-component.html',
  styleUrl: './video-browser-component.css',
})
export class VideoBrowserComponent implements OnInit {

  constructor(
    private videoStorage: VideoStorageReactiveService,
    private userInfoService: UserInfoService
  ) {
  }

  ngOnInit() {
  }

  isLoading(): boolean {
    return this.videoStorage.isLoadingVideoList();
  }

  hasMoreVideos(): boolean {
    return this.videoStorage.hasMore();
  }

  videoList(): VideoDetails[] {
    return this.videoStorage.videoList() ?? [];
  }

  isLoadingUserInfo(): boolean {
    return this.userInfoService.isInitializing();
  }

  canViewVideos(): boolean {
    return this.userInfoService.canViewVideos();
  }

  loadMoreVideos() {
    this.videoStorage.loadMore();
  }
}
