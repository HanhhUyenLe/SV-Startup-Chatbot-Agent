import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScheduleRoutingModule } from './schedule-routing-module';
import { ScheduleManagement } from './schedule-management/schedule-management';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ScheduleRoutingModule,
    ScheduleManagement,
    MatTooltipModule,
    MatProgressSpinnerModule
  ]
})
export class ScheduleModule { }
