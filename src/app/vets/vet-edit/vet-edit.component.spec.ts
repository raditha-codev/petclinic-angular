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
import {ReactiveFormsModule} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatSelectModule} from '@angular/material/select';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {of, throwError} from 'rxjs';

import {VetEditComponent} from './vet-edit.component';
import {VetService} from '../vet.service';
import {Vet} from '../vet';
import {SpecialtyService} from '../../specialties/specialty.service';
import {Specialty} from '../../specialties/specialty';

describe('VetEditComponent', () => {
  let component: VetEditComponent;
  let fixture: ComponentFixture<VetEditComponent>;
  let vetService: {updateVet: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  let vet: Vet;
  const specs: Specialty[] = [{id: 1, name: 'radiology'}, {id: 2, name: 'surgery'}];

  beforeEach(async () => {
    vet = {id: 3, firstName: 'Linda', lastName: 'Douglas', specialties: [{id: 2, name: 'surgery'}]};
    vetService = {updateVet: vi.fn()};
    router = {navigate: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ReactiveFormsModule, MatSelectModule, NoopAnimationsModule, VetEditComponent],
      providers: [
        {provide: VetService, useValue: vetService},
        {provide: SpecialtyService, useValue: {}},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {data: {specs, vet}}}},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VetEditComponent);
    component = fixture.componentInstance;
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    fixture.detectChanges();
  });

  it('should create VetEditComponent', () => {
    expect(component).toBeTruthy();
  });

  it('initialises the form from the resolved vet and specialties', () => {
    expect(component.specList).toEqual(specs);
    expect(component.vetEditForm.value).toEqual({
      id: 3,
      firstName: 'Linda',
      lastName: 'Douglas',
      specialties: [{id: 2, name: 'surgery'}],
    });
    expect(component.vetEditForm.valid).toBe(true);
  });

  it('marks the form invalid when the first name is too short', () => {
    component.firstNameCtrl.setValue('L');

    expect(component.firstNameCtrl.hasError('minlength')).toBe(true);
    expect(component.vetEditForm.valid).toBe(false);
  });

  it('compareSpecFn compares specialties by id', () => {
    expect(component.compareSpecFn({id: 1, name: 'a'}, {id: 1, name: 'b'})).toBe(true);
    expect(component.compareSpecFn({id: 1, name: 'a'}, {id: 2, name: 'a'})).toBe(false);
    expect(component.compareSpecFn(null, null)).toBe(true);
  });

  it('onSubmit updates the vet and navigates to the vet list', () => {
    vetService.updateVet.mockReturnValue(of(vet));

    component.onSubmit(component.vetEditForm.value);

    expect(vetService.updateVet).toHaveBeenCalledExactlyOnceWith('3', expect.objectContaining({firstName: 'Linda'}));
    expect(router.navigate).toHaveBeenCalledWith(['/vets']);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    vetService.updateVet.mockReturnValue(throwError(() => 'update failed'));

    component.onSubmit(vet);

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
