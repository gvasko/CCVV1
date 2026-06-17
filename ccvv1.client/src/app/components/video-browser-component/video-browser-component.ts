import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { VideoDetails } from '../../model/video-details';
import { VideoStorageService } from '../../services/video-storage-service';
import { VideoCardComponent } from '../video-card-component/video-card-component';

@Component({
  selector: 'app-video-browser-component',
  imports: [CommonModule, VideoCardComponent],
  templateUrl: './video-browser-component.html',
  styleUrl: './video-browser-component.css',
})
export class VideoBrowserComponent implements OnInit {
  videos: VideoDetails[] = [];

  constructor(private videoStorage: VideoStorageService) { }

  ngOnInit() {
    this.videos = this.videoStorage.getVideoList(new Date());
  }

}
