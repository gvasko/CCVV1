import { Component, input, InputSignal, OnInit } from '@angular/core';
import { VideoDetails } from '../../model/video-details';
import { Router } from '@angular/router';
import { VideoStorageReactiveService } from '../../services/video-storage-service';

@Component({
  selector: 'app-video-card-component',
  imports: [],
  templateUrl: './video-card-component.html',
  styleUrl: './video-card-component.css',
})
export class VideoCardComponent implements OnInit {
  eventId: InputSignal<string> = input('eventId');
  video: VideoDetails;
  imageSrc: string = '';

  constructor(private router: Router, private videoStorage: VideoStorageReactiveService) {
    this.video = this.videoStorage.getNullVideo();
  }

  ngOnInit() {
    const vid = this.videoStorage.getVideoDetails(this.eventId());
    if (this.eventId() && vid) {
      this.video = vid;
      this.imageSrc = vid.thumbnailUrl;
    }
  }

  onMouseEnter() {
    if (this.video.previewUrl) {
      this.imageSrc = this.video.previewUrl;
    }
  }

  onMouseLeave() {
    this.imageSrc = this.video.thumbnailUrl;
  }

  watchVideo() {
    if (this.eventId()) {
      this.router.navigate(['/watch', this.eventId()]);
    }
  }
}
