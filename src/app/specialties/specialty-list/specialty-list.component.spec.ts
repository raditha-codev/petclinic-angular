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
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {SpecialtyListComponent} from './specialty-list.component';
import {SpecialtyService} from '../specialty.service';
import {Specialty} from '../specialty';

describe('SpecialtyListComponent', () => {
  let component: SpecialtyListComponent;
  let fixture: ComponentFixture<SpecialtyListComponent>;
  let specialtyService: {getSpecialties: ReturnType<typeof vi.fn>; deleteSpecialty: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  let testSpecialties: Specialty[];

  beforeEach(async () => {
    specialtyService = {getSpecialties: vi.fn(), deleteSpecialty: vi.fn()};
    router = {navigate: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, SpecialtyListComponent],
      providers: [
        {provide: SpecialtyService, useValue: specialtyService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    testSpecialties = [{id: 1, name: 'radiology'}, {id: 2, name: 'surgery'}];
    specialtyService.getSpecialties.mockReturnValue(of(testSpecialties));
    fixture = TestBed.createComponent(SpecialtyListComponent);
    component = fixture.componentInstance;
  });

  function clickButton(text: string, index = 0) {
    fixture.debugElement.queryAll(By.css('button'))
      .filter((b) => b.nativeElement.textContent.trim() === text)[index]
      .triggerEventHandler('click', null);
  }

  it('should create SpecialtyListComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads and renders specialties on init', () => {
    fixture.detectChanges();

    expect(specialtyService.getSpecialties).toHaveBeenCalledTimes(1);
    expect(component.specialties).toEqual(testSpecialties);
    expect(component.isSpecialitiesDataReceived).toBe(true);
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(2);
  });

  it('sets errorMessage and still marks data as received when loading fails', () => {
    specialtyService.getSpecialties.mockReturnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
    expect(component.isSpecialitiesDataReceived).toBe(true);
  });

  it('Delete button removes the specialty from the list', () => {
    specialtyService.deleteSpecialty.mockReturnValue(of(null));
    fixture.detectChanges();

    clickButton('Delete', 0);

    expect(specialtyService.deleteSpecialty).toHaveBeenCalledExactlyOnceWith('1');
    expect(component.responseStatus).toBeNull();
    expect(component.specialties).toEqual([{id: 2, name: 'surgery'}]);
  });

  it('keeps the list and sets errorMessage when deletion fails', () => {
    specialtyService.deleteSpecialty.mockReturnValue(throwError(() => 'in use'));
    fixture.detectChanges();

    component.deleteSpecialty(testSpecialties[0]);

    expect(component.errorMessage).toBe('in use');
    expect(component.specialties.length).toBe(2);
  });

  it('onNewSpecialty appends the new specialty and hides the add form', () => {
    fixture.detectChanges();
    component.showAddSpecialtyComponent();
    expect(component.isInsert).toBe(true);

    component.onNewSpecialty({id: 3, name: 'dentistry'});

    expect(component.specialties.map((s) => s.name)).toEqual(['radiology', 'surgery', 'dentistry']);
    expect(component.isInsert).toBe(false);
  });

  it('Edit button navigates to the specialty edit page', () => {
    fixture.detectChanges();
    clickButton('Edit', 1);
    expect(router.navigate).toHaveBeenCalledWith(['/specialties', '2', 'edit']);
  });

  it('Home button navigates to the welcome page', () => {
    fixture.detectChanges();
    clickButton('Home');
    expect(router.navigate).toHaveBeenCalledWith(['/welcome']);
  });
});
