import { Component, input, InputSignal, OnInit } from '@angular/core';
import { VideoDetails } from '../../model/video-details';
import { Router } from '@angular/router';
import { VideoStorageReactiveService } from '../../services/video-storage-service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-video-card-component',
  imports: [DatePipe],
  templateUrl: './video-card-component.html',
  styleUrl: './video-card-component.css',
})
export class VideoCardComponent implements OnInit {
  eventId: InputSignal<string> = input('eventId');
  video: VideoDetails;
  previewEnabled = false;
  constructor(private router: Router, private videoStorage: VideoStorageReactiveService) {
    this.video = this.videoStorage.getNullVideo();
  }

  ngOnInit() {
    const vid = this.videoStorage.getVideoDetails(this.eventId());
    if (this.eventId() && vid) {
      this.video = vid;
    }
  }

  getImageSrc(): string {
    const thumbnailUrl = this.video?.thumbnailUrl;
    return this.previewEnabled ? this.video?.previewUrl ?? thumbnailUrl : thumbnailUrl;
  }

  setPreviewOn() {
    this.previewEnabled = true;
  }

  setPreviewOff() {
    this.previewEnabled = false;
  }

  togglePreview() {
    this.previewEnabled = !this.previewEnabled;
  }

  watchVideo() {
    if (this.eventId()) {
      this.router.navigate(['/watch', this.eventId()]);
    }
  }
}
