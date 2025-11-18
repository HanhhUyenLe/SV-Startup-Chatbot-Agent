import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScheduleDialog } from './schedule-dialog';

describe('ScheduleDialog', () => {
  let component: ScheduleDialog;
  let fixture: ComponentFixture<ScheduleDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScheduleDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
