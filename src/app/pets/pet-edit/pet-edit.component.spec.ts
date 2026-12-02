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
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatMomentDateModule} from '@angular/material-moment-adapter';
import {of, throwError} from 'rxjs';

import {PetEditComponent} from './pet-edit.component';
import {PetService} from '../pet.service';
import {Pet} from '../pet';
import {OwnerService} from '../../owners/owner.service';
import {Owner} from '../../owners/owner';
import {PetTypeService} from '../../pettypes/pettype.service';
import {PetType} from '../../pettypes/pettype';

// Router params are strings, even where the service signature says number.
const routeId = '1';

describe('PetEditComponent', () => {
  let component: PetEditComponent;
  let fixture: ComponentFixture<PetEditComponent>;
  let petService: jasmine.SpyObj<PetService>;
  let ownerService: jasmine.SpyObj<OwnerService>;
  let petTypeService: jasmine.SpyObj<PetTypeService>;
  let router: jasmine.SpyObj<Router>;
  let testPet: Pet;

  const owner: Owner = {
    id: 1,
    firstName: 'George',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: null,
  };
  const petTypes: PetType[] = [{id: 1, name: 'cat'}, {id: 2, name: 'dog'}];

  beforeEach(waitForAsync(() => {
    testPet = {
      id: 1,
      name: 'Leo',
      birthDate: '2010-09-07',
      type: {id: 1, name: 'cat'},
      ownerId: 1,
      owner,
      visits: null,
    };
    petService = jasmine.createSpyObj<PetService>('PetService', ['getPetById', 'updatePet']);
    ownerService = jasmine.createSpyObj<OwnerService>('OwnerService', ['getOwnerById']);
    petTypeService = jasmine.createSpyObj<PetTypeService>('PetTypeService', ['getPetTypes']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    petService.getPetById.and.returnValue(of(testPet));
    ownerService.getOwnerById.and.returnValue(of(owner));
    petTypeService.getPetTypes.and.returnValue(of(petTypes));

    TestBed.configureTestingModule({
      declarations: [PetEditComponent],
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
    fixture = TestBed.createComponent(PetEditComponent);
    component = fixture.componentInstance;
  });

  it('should create PetEditComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads pet types, the pet and its owner on init', () => {
    fixture.detectChanges();

    expect(petTypeService.getPetTypes).toHaveBeenCalledTimes(1);
    expect(petService.getPetById).toHaveBeenCalledOnceWith(routeId as unknown as number);
    expect(ownerService.getOwnerById).toHaveBeenCalledOnceWith(1);
    expect(component.petTypes).toEqual(petTypes);
    expect(component.pet).toEqual(testPet);
    expect(component.currentOwner).toEqual(owner);
    expect(component.currentType).toEqual({id: 1, name: 'cat'});
  });

  it('sets errorMessage when loading the pet fails', () => {
    petService.getPetById.and.returnValue(throwError(() => 'pet not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('pet not found');
    expect(ownerService.getOwnerById).not.toHaveBeenCalled();
  });

  it('onSubmit updates the pet with the current type and formatted birth date', () => {
    fixture.detectChanges();
    petService.updatePet.and.returnValue(of(testPet));
    component.currentType = petTypes[1];
    const edited = {...testPet, name: 'Max', birthDate: new Date(2011, 2, 4) as any};

    component.onSubmit(edited);

    expect(petService.updatePet).toHaveBeenCalledOnceWith('1', jasmine.objectContaining({
      name: 'Max',
      birthDate: '2011-03-04',
      type: petTypes[1],
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    fixture.detectChanges();
    petService.updatePet.and.returnValue(throwError(() => 'update failed'));

    component.onSubmit({...testPet});

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('gotoOwnerDetail navigates to the given owner', () => {
    component.gotoOwnerDetail(owner);
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });
});
