import { Routes } from '@angular/router';
import { VideoBrowserComponent } from './components/video-browser-component/video-browser-component';
import { VideoPlayerComponent } from './components/video-player-component/video-player-component';
import { RedirectComponent } from './components/auth/redirect-component/redirect-component';
import { LoginFailedComponent } from './components/auth/login-failed-component/login-failed-component';
import { HomeComponent } from './components/home-component/home-component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'browse', component: VideoBrowserComponent },
  { path: 'watch/:eventId', component: VideoPlayerComponent },
  { path: 'redirect', component: RedirectComponent },
  { path: 'login-failed', component: LoginFailedComponent },
  { path: '**', redirectTo: '' }
];
