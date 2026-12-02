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
import {of, throwError} from 'rxjs';

import {VetAddComponent} from './vet-add.component';
import {VetService} from '../vet.service';
import {Vet} from '../vet';
import {SpecialtyService} from '../../specialties/specialty.service';
import {Specialty} from '../../specialties/specialty';

describe('VetAddComponent', () => {
  let component: VetAddComponent;
  let fixture: ComponentFixture<VetAddComponent>;
  let vetService: jasmine.SpyObj<VetService>;
  let specialtyService: jasmine.SpyObj<SpecialtyService>;
  let router: jasmine.SpyObj<Router>;
  const specialties: Specialty[] = [{id: 1, name: 'radiology'}, {id: 2, name: 'surgery'}];

  beforeEach(waitForAsync(() => {
    vetService = jasmine.createSpyObj<VetService>('VetService', ['addVet']);
    specialtyService = jasmine.createSpyObj<SpecialtyService>('SpecialtyService', ['getSpecialties']);
    specialtyService.getSpecialties.and.returnValue(of(specialties));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      declarations: [VetAddComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [
        {provide: VetService, useValue: vetService},
        {provide: SpecialtyService, useValue: specialtyService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VetAddComponent);
    component = fixture.componentInstance;
  });

  it('should create VetAddComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the specialties list on init', () => {
    fixture.detectChanges();

    expect(specialtyService.getSpecialties).toHaveBeenCalledTimes(1);
    expect(component.specialtiesList).toEqual(specialties);
  });

  it('sets errorMessage when loading specialties fails', () => {
    specialtyService.getSpecialties.and.returnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
  });

  it('onSubmit adds the vet with the selected specialty and navigates to the vet list', () => {
    fixture.detectChanges();
    vetService.addVet.and.returnValue(of({id: 7} as Vet));
    component.selectedSpecialty = specialties[1];

    component.onSubmit({id: 99, firstName: 'Helen', lastName: 'Leary'} as Vet);

    expect(vetService.addVet).toHaveBeenCalledOnceWith(
      {id: null, firstName: 'Helen', lastName: 'Leary', specialties: [specialties[1]]});
    expect(component.vet).toEqual({id: 7} as Vet);
    expect(router.navigate).toHaveBeenCalledWith(['/vets']);
  });

  it('onSubmit sends no specialties when none is selected', () => {
    fixture.detectChanges();
    vetService.addVet.and.returnValue(of({id: 7} as Vet));

    component.onSubmit({firstName: 'Helen', lastName: 'Leary'} as Vet);

    expect(vetService.addVet).toHaveBeenCalledOnceWith(jasmine.objectContaining({specialties: []}));
  });

  it('onSubmit sets errorMessage and does not navigate when addVet fails', () => {
    fixture.detectChanges();
    vetService.addVet.and.returnValue(throwError(() => 'invalid vet'));

    component.onSubmit({firstName: 'Helen', lastName: 'Leary'} as Vet);

    expect(component.errorMessage).toBe('invalid vet');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
