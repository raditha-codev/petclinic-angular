/*
 *
 *  * Copyright 2016-2017 the original author or authors.
 *  *
 *  * Licensed under the Apache License, Version 2.0 (the "License");
 *  * you may not use this file except in compliance with the License.
 *  * You may obtain a copy of the License at
 *  *
 *  *      http://www.apache.org/licenses/LICENSE-2.0
 *  *
 *  * Unless required by applicable law or agreed to in writing, software
 *  * distributed under the License is distributed on an "AS IS" BASIS,
 *  * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  * See the License for the specific language governing permissions and
 *  * limitations under the License.
 *
 */

/**
 * @author Vitaliy Fedoriv
 */

import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {VisitListComponent} from './visit-list.component';
import {VisitService} from '../visit.service';
import {Visit} from '../visit';

describe('VisitListComponent', () => {
  let component: VisitListComponent;
  let fixture: ComponentFixture<VisitListComponent>;
  let visitService: jasmine.SpyObj<VisitService>;
  let router: jasmine.SpyObj<Router>;
  let testVisits: Visit[];

  beforeEach(waitForAsync(() => {
    visitService = jasmine.createSpyObj<VisitService>('VisitService', ['deleteVisit']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      declarations: [VisitListComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [
        {provide: VisitService, useValue: visitService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    testVisits = [
      {id: 1, date: '2016-09-07', description: 'rabies shot', pet: null},
      {id: 2, date: '2017-03-04', description: 'spayed', pet: null},
    ];
    fixture = TestBed.createComponent(VisitListComponent);
    component = fixture.componentInstance;
    component.visits = testVisits;
    spyOn(console, 'log');
    fixture.detectChanges();
  });

  function clickButton(text: string, index = 0) {
    fixture.debugElement.queryAll(By.css('button'))
      .filter((b) => b.nativeElement.textContent.trim() === text)[index]
      .triggerEventHandler('click', null);
  }

  it('should create VisitListComponent', () => {
    expect(component).toBeTruthy();
  });

  it('renders one row per visit', () => {
    expect(fixture.debugElement.queryAll(By.css('tr')).filter((r) => r.query(By.css('button'))).length).toBe(2);
  });

  it('Delete Visit button removes the visit from the list', () => {
    visitService.deleteVisit.and.returnValue(of(null));

    clickButton('Delete Visit', 0);

    expect(visitService.deleteVisit).toHaveBeenCalledOnceWith('1');
    expect(component.responseStatus).toBeNull();
    expect(component.visits.map((v) => v.id)).toEqual([2]);
    expect(component.noVisits).toBeFalse();
  });

  it('sets noVisits once the last visit is deleted', () => {
    visitService.deleteVisit.and.returnValue(of(null));

    component.deleteVisit(testVisits[0]);
    component.deleteVisit(testVisits[0]);

    expect(component.visits.length).toBe(0);
    expect(component.noVisits).toBeTrue();
  });

  it('keeps the list and sets errorMessage when deletion fails', () => {
    visitService.deleteVisit.and.returnValue(throwError(() => 'delete failed'));

    component.deleteVisit(testVisits[0]);

    expect(component.errorMessage).toBe('delete failed');
    expect(component.visits.length).toBe(2);
  });

  it('Edit Visit button navigates to the visit edit page', () => {
    clickButton('Edit Visit', 1);
    expect(router.navigate).toHaveBeenCalledWith(['/visits', 2, 'edit']);
  });
});
