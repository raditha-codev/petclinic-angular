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

import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {provideRouter, Router} from '@angular/router';
import {of, throwError} from 'rxjs';

import {OwnerListComponent} from './owner-list.component';
import {OwnerService} from '../owner.service';
import {Owner} from '../owner';

describe('OwnerListComponent', () => {
  let component: OwnerListComponent;
  let fixture: ComponentFixture<OwnerListComponent>;
  let ownerService: {getOwners: ReturnType<typeof vi.fn>; searchOwners: ReturnType<typeof vi.fn>};
  let router: Router;
  let testOwners: Owner[];

  beforeEach(async () => {
    ownerService = {getOwners: vi.fn(), searchOwners: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [FormsModule, OwnerListComponent],
      providers: [provideRouter([]), {provide: OwnerService, useValue: ownerService}],
    }).compileComponents();
  });

  beforeEach(() => {
    testOwners = [{
      id: 1,
      firstName: 'George',
      lastName: 'Franklin',
      address: '110 W. Liberty St.',
      city: 'Madison',
      telephone: '6085551023',
      pets: [{
        id: 1,
        name: 'Leo',
        birthDate: '2010-09-07',
        type: {id: 1, name: 'cat'},
        ownerId: null,
        owner: null,
        visits: null,
      }],
    }];
    ownerService.getOwners.mockReturnValue(of(testOwners));

    fixture = TestBed.createComponent(OwnerListComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create OwnerListComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads owners on init and marks the data as received', () => {
    fixture.detectChanges();

    expect(ownerService.getOwners).toHaveBeenCalledTimes(1);
    expect(component.owners).toEqual(testOwners);
    expect(component.isOwnersDataReceived).toBe(true);
  });

  it('renders the owner full name', () => {
    fixture.detectChanges();

    const el = fixture.debugElement.query(By.css('.ownerFullName')).nativeElement;
    expect(el.textContent.trim()).toBe('George Franklin');
  });

  it('sets errorMessage and still marks data as received when loading fails', () => {
    ownerService.getOwners.mockReturnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
    expect(component.isOwnersDataReceived).toBe(true);
  });

  it('onSelect navigates to the owner detail page', () => {
    fixture.detectChanges();
    component.onSelect(testOwners[0]);
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('Add Owner button navigates to the add owner page', () => {
    fixture.detectChanges();
    const addButton = fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === 'Add Owner');

    addButton.triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/owners/add']);
  });

  it('searchByLastName with an empty string reloads all owners', () => {
    fixture.detectChanges();
    ownerService.getOwners.mockClear();

    component.searchByLastName('');

    expect(ownerService.getOwners).toHaveBeenCalledTimes(1);
    expect(ownerService.searchOwners).not.toHaveBeenCalled();
  });

  it('searchByLastName delegates to OwnerService.searchOwners', () => {
    const found = [{...testOwners[0], id: 2, lastName: 'Davis'}];
    ownerService.searchOwners.mockReturnValue(of(found));
    fixture.detectChanges();

    component.searchByLastName('Davis');

    expect(ownerService.searchOwners).toHaveBeenCalledExactlyOnceWith('Davis');
    expect(component.owners).toEqual(found);
  });

  it('searchByLastName clears the owners list when the search fails', () => {
    ownerService.searchOwners.mockReturnValue(throwError(() => 'not found'));
    fixture.detectChanges();

    component.searchByLastName('Nobody');

    expect(component.owners).toBeNull();
  });
});
