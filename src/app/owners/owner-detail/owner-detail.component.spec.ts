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
import {By} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, provideRouter, Router} from '@angular/router';
import {of, throwError} from 'rxjs';

import {OwnerDetailComponent} from './owner-detail.component';
import {OwnerService} from '../owner.service';
import {Owner} from '../owner';

// Router params are strings, even where the service signature says number.
const routeId = '10';

describe('OwnerDetailComponent', () => {
  let component: OwnerDetailComponent;
  let fixture: ComponentFixture<OwnerDetailComponent>;
  let ownerService: jasmine.SpyObj<OwnerService>;
  let router: Router;

  const owner: Owner = {
    id: 10,
    firstName: 'James',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: [],
  };

  beforeEach(waitForAsync(() => {
    ownerService = jasmine.createSpyObj<OwnerService>('OwnerService', ['getOwnerById']);
    ownerService.getOwnerById.and.returnValue(of(owner));
    TestBed.configureTestingModule({
      declarations: [OwnerDetailComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [
        provideRouter([]),
        {provide: OwnerService, useValue: ownerService},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: routeId}}}},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OwnerDetailComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
  });

  function clickButton(text: string) {
    const button = fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === text);
    button.triggerEventHandler('click', null);
  }

  it('should create OwnerDetailComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the owner by route id and renders the full name', () => {
    fixture.detectChanges();

    expect(ownerService.getOwnerById).toHaveBeenCalledOnceWith(routeId as unknown as number);
    const fullName = fixture.debugElement.query(By.css('.ownerFullName')).nativeElement;
    expect(fullName.textContent.trim()).toBe('James Franklin');
  });

  it('sets errorMessage when loading the owner fails', () => {
    ownerService.getOwnerById.and.returnValue(throwError(() => 'owner not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('owner not found');
  });

  it('Back button navigates to the owners list', () => {
    fixture.detectChanges();
    clickButton('Back');
    expect(router.navigate).toHaveBeenCalledWith(['/owners']);
  });

  it('Edit Owner button navigates to the edit page', () => {
    fixture.detectChanges();
    clickButton('Edit Owner');
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 10, 'edit']);
  });

  it('Add New Pet button navigates to the add pet page', () => {
    fixture.detectChanges();
    clickButton('Add New Pet');
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 10, 'pets', 'add']);
  });
});
