import { Component, OnInit } from '@angular/core';
import { broadcastResponseToMainFrame } from '@azure/msal-browser/redirect-bridge';

@Component({
  selector: 'app-redirect-component',
  imports: [],
  templateUrl: './redirect-component.html',
  styleUrl: './redirect-component.css',
})
export class RedirectComponent implements OnInit {
  ngOnInit() {
    broadcastResponseToMainFrame().catch((error: Error) => {
      console.error('Error broadcasting response to main frame:', error);
    });
  }
}
