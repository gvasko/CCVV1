import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoBrowserComponent } from './video-browser-component';

describe('VideoBrowserComponent', () => {
  let component: VideoBrowserComponent;
  let fixture: ComponentFixture<VideoBrowserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoBrowserComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VideoBrowserComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
