import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VideoStorageService } from '../../services/video-storage-service';
import { VideoDetails } from '../../model/video-details';

@Component({
  selector: 'app-video-player-component',
  imports: [RouterLink],
  templateUrl: './video-player-component.html',
  styleUrl: './video-player-component.css',
})
export class VideoPlayerComponent implements OnInit {
  eventId: string | null = '';
  videoUrl: string | null = null;
  video: VideoDetails;

  constructor(private route: ActivatedRoute, private videoStorage: VideoStorageService) {
    this.video = this.videoStorage.getNullVideo();
  }

  ngOnInit() {
    this.eventId = this.route.snapshot.paramMap.get('id');
    if (this.eventId !== null) {
      this.videoUrl = this.videoStorage.getVideoUrl(this.eventId);
      const vid = this.videoStorage.getVideoDetails(this.eventId);
      if (vid) {
        this.video = vid;
      }
    }
  }

}
