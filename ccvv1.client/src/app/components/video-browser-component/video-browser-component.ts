import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { VideoDetails } from '../../model/video-details';
import { VideoStorageReactiveService } from '../../services/video-storage-service';
import { VideoCardComponent } from '../video-card-component/video-card-component';

@Component({
  selector: 'app-video-browser-component',
  imports: [CommonModule, VideoCardComponent],
  templateUrl: './video-browser-component.html',
  styleUrl: './video-browser-component.css',
})
export class VideoBrowserComponent implements OnInit {

  constructor(private videoStorage: VideoStorageReactiveService) { }

  ngOnInit() {
  }

  isLoading(): boolean {
    return this.videoStorage.isLoadingVideoList();
  }

  videoList(): VideoDetails[] {
    return this.videoStorage.videoList() ?? [];
  }

}
