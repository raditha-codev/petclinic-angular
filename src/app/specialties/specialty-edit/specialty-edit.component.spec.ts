/*
 *
 *  * Copyright 2017-2018 the original author or authors.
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
import {ActivatedRoute, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {SpecialtyEditComponent} from './specialty-edit.component';
import {SpecialtyService} from '../specialty.service';
import {Specialty} from '../specialty';

describe('SpecialtyEditComponent', () => {
  let component: SpecialtyEditComponent;
  let fixture: ComponentFixture<SpecialtyEditComponent>;
  let specialtyService: {getSpecialtyById: ReturnType<typeof vi.fn>; updateSpecialty: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  const testSpecialty: Specialty = {id: 1, name: 'radiology'};

  beforeEach(async () => {
    specialtyService = {getSpecialtyById: vi.fn(), updateSpecialty: vi.fn()};
    specialtyService.getSpecialtyById.mockReturnValue(of(testSpecialty));
    router = {navigate: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, SpecialtyEditComponent],
      providers: [
        {provide: SpecialtyService, useValue: specialtyService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: '1'}}}},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecialtyEditComponent);
    component = fixture.componentInstance;
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('should create SpecialtyEditComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the specialty from the route id on init', () => {
    fixture.detectChanges();

    expect(specialtyService.getSpecialtyById).toHaveBeenCalledExactlyOnceWith('1');
    expect(component.specialty).toEqual(testSpecialty);
  });

  it('sets errorMessage when loading fails', () => {
    specialtyService.getSpecialtyById.mockReturnValue(throwError(() => 'not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('not found');
  });

  it('onSubmit updates the specialty and navigates back to the list', () => {
    specialtyService.updateSpecialty.mockReturnValue(of(testSpecialty));
    fixture.detectChanges();

    component.onSubmit({id: 1, name: 'surgery'});

    expect(specialtyService.updateSpecialty).toHaveBeenCalledExactlyOnceWith('1', {id: 1, name: 'surgery'});
    expect(router.navigate).toHaveBeenCalledWith(['/specialties']);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    specialtyService.updateSpecialty.mockReturnValue(throwError(() => 'update failed'));
    fixture.detectChanges();

    component.onSubmit({id: 1, name: 'surgery'});

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Cancel button navigates back to the list', () => {
    fixture.detectChanges();
    fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === 'Cancel')
      .triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/specialties']);
  });
});
