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
import {ActivatedRoute, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {MatMomentDateModule} from '@angular/material-moment-adapter';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {of, throwError} from 'rxjs';

import {PetAddComponent} from './pet-add.component';
import {PetService} from '../pet.service';
import {Pet} from '../pet';
import {OwnerService} from '../../owners/owner.service';
import {Owner} from '../../owners/owner';
import {PetTypeService} from '../../pettypes/pettype.service';
import {PetType} from '../../pettypes/pettype';

// Router params are strings, even where the service signature says number.
const routeId = '1';

describe('PetAddComponent', () => {
  let component: PetAddComponent;
  let fixture: ComponentFixture<PetAddComponent>;
  let petService: jasmine.SpyObj<PetService>;
  let ownerService: jasmine.SpyObj<OwnerService>;
  let petTypeService: jasmine.SpyObj<PetTypeService>;
  let router: jasmine.SpyObj<Router>;

  const owner: Owner = {
    id: 1,
    firstName: 'George',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: [],
  };
  const petTypes: PetType[] = [{id: 1, name: 'cat'}, {id: 2, name: 'dog'}];

  beforeEach(waitForAsync(() => {
    petService = jasmine.createSpyObj<PetService>('PetService', ['addPet']);
    ownerService = jasmine.createSpyObj<OwnerService>('OwnerService', ['getOwnerById']);
    petTypeService = jasmine.createSpyObj<PetTypeService>('PetTypeService', ['getPetTypes']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    ownerService.getOwnerById.and.returnValue(of(owner));
    petTypeService.getPetTypes.and.returnValue(of(petTypes));

    TestBed.configureTestingModule({
      declarations: [PetAddComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, MatDatepickerModule, MatMomentDateModule],
      providers: [
        {provide: PetService, useValue: petService},
        {provide: OwnerService, useValue: ownerService},
        {provide: PetTypeService, useValue: petTypeService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: routeId}}}},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PetAddComponent);
    component = fixture.componentInstance;
  });

  it('should create PetAddComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads pet types and the owner from the route on init', () => {
    fixture.detectChanges();

    expect(petTypeService.getPetTypes).toHaveBeenCalledTimes(1);
    expect(ownerService.getOwnerById).toHaveBeenCalledOnceWith(routeId as unknown as number);
    expect(component.petTypes).toEqual(petTypes);
    expect(component.currentOwner).toEqual(owner);
  });

  it('sets errorMessage when loading pet types fails', () => {
    petTypeService.getPetTypes.and.returnValue(throwError(() => 'pet types unavailable'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('pet types unavailable');
  });

  it('sets errorMessage when loading the owner fails', () => {
    ownerService.getOwnerById.and.returnValue(throwError(() => 'owner not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('owner not found');
  });

  it('onSubmit adds the pet for the current owner with a formatted birth date', () => {
    fixture.detectChanges();
    const saved = {id: 7, name: 'Leo'} as Pet;
    petService.addPet.and.returnValue(of(saved));
    const pet = {id: 99, name: 'Leo', birthDate: new Date(2020, 0, 15) as any, type: petTypes[0]} as Pet;

    component.onSubmit(pet);

    expect(petService.addPet).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      id: null,
      name: 'Leo',
      birthDate: '2020-01-15',
      owner,
    }));
    expect(component.pet).toEqual(saved);
    expect(component.addedSuccess).toBeTrue();
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('onSubmit sets errorMessage and does not navigate when addPet fails', () => {
    fixture.detectChanges();
    petService.addPet.and.returnValue(throwError(() => 'invalid pet'));

    component.onSubmit({name: 'Leo', birthDate: '2020-01-15'} as Pet);

    expect(component.errorMessage).toBe('invalid pet');
    expect(component.addedSuccess).toBeFalse();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Back button navigates to the owner detail page', () => {
    fixture.detectChanges();
    const back = fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.includes('Back'));

    back.triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });
});
