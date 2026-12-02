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
  let vetService: jasmine.SpyObj<VetService>;
  let router: jasmine.SpyObj<Router>;
  let vet: Vet;
  const specs: Specialty[] = [{id: 1, name: 'radiology'}, {id: 2, name: 'surgery'}];

  beforeEach(waitForAsync(() => {
    vet = {id: 3, firstName: 'Linda', lastName: 'Douglas', specialties: [{id: 2, name: 'surgery'}]};
    vetService = jasmine.createSpyObj<VetService>('VetService', ['updateVet']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      declarations: [VetEditComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ReactiveFormsModule, MatSelectModule, NoopAnimationsModule],
      providers: [
        {provide: VetService, useValue: vetService},
        {provide: SpecialtyService, useValue: {}},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {data: {specs, vet}}}},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VetEditComponent);
    component = fixture.componentInstance;
    spyOn(console, 'log');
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
    expect(component.vetEditForm.valid).toBeTrue();
  });

  it('marks the form invalid when the first name is too short', () => {
    component.firstNameCtrl.setValue('L');

    expect(component.firstNameCtrl.hasError('minlength')).toBeTrue();
    expect(component.vetEditForm.valid).toBeFalse();
  });

  it('compareSpecFn compares specialties by id', () => {
    expect(component.compareSpecFn({id: 1, name: 'a'}, {id: 1, name: 'b'})).toBeTrue();
    expect(component.compareSpecFn({id: 1, name: 'a'}, {id: 2, name: 'a'})).toBeFalse();
    expect(component.compareSpecFn(null, null)).toBeTrue();
  });

  it('onSubmit updates the vet and navigates to the vet list', () => {
    vetService.updateVet.and.returnValue(of(vet));

    component.onSubmit(component.vetEditForm.value);

    expect(vetService.updateVet).toHaveBeenCalledOnceWith('3', jasmine.objectContaining({firstName: 'Linda'}));
    expect(router.navigate).toHaveBeenCalledWith(['/vets']);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    vetService.updateVet.and.returnValue(throwError(() => 'update failed'));

    component.onSubmit(vet);

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
