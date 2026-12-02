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
import {MatMomentDateModule} from '@angular/material-moment-adapter';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {of, throwError} from 'rxjs';

import {VisitEditComponent} from './visit-edit.component';
import {VisitService} from '../visit.service';
import {Visit} from '../visit';
import {PetService} from '../../pets/pet.service';
import {Pet} from '../../pets/pet';
import {OwnerService} from '../../owners/owner.service';
import {Owner} from '../../owners/owner';

describe('VisitEditComponent', () => {
  let component: VisitEditComponent;
  let fixture: ComponentFixture<VisitEditComponent>;
  let visitService: jasmine.SpyObj<VisitService>;
  let petService: jasmine.SpyObj<PetService>;
  let ownerService: jasmine.SpyObj<OwnerService>;
  let router: jasmine.SpyObj<Router>;
  let testPet: Pet;
  let testVisit: Visit;

  const owner: Owner = {
    id: 6,
    firstName: 'George',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: null,
  };

  beforeEach(waitForAsync(() => {
    testPet = {
      id: 4,
      ownerId: 6,
      name: 'Leo',
      birthDate: '2010-09-07',
      type: {id: 1, name: 'cat'},
      owner: null,
      visits: null,
    };
    testVisit = {id: 1, date: '2016-09-07', description: 'rabies shot', pet: null, petId: 4};
    visitService = jasmine.createSpyObj<VisitService>('VisitService', ['getVisitById', 'updateVisit']);
    petService = jasmine.createSpyObj<PetService>('PetService', ['getPetById']);
    ownerService = jasmine.createSpyObj<OwnerService>('OwnerService', ['getOwnerById']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    visitService.getVisitById.and.returnValue(of(testVisit));
    petService.getPetById.and.returnValue(of(testPet));
    ownerService.getOwnerById.and.returnValue(of(owner));

    TestBed.configureTestingModule({
      declarations: [VisitEditComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, MatDatepickerModule, MatMomentDateModule],
      providers: [
        {provide: VisitService, useValue: visitService},
        {provide: PetService, useValue: petService},
        {provide: OwnerService, useValue: ownerService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: '1'}}}},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VisitEditComponent);
    component = fixture.componentInstance;
  });

  it('should create VisitEditComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the visit, its pet and the pet owner on init', () => {
    fixture.detectChanges();

    expect(visitService.getVisitById).toHaveBeenCalledOnceWith('1');
    expect(petService.getPetById).toHaveBeenCalledOnceWith(4);
    expect(ownerService.getOwnerById).toHaveBeenCalledOnceWith(6);
    expect(component.visit).toEqual(testVisit);
    expect(component.currentPet).toEqual(testPet);
    expect(component.currentPetType).toEqual({id: 1, name: 'cat'});
    expect(component.currentOwner).toEqual(owner);
  });

  it('sets errorMessage when loading the visit fails', () => {
    visitService.getVisitById.and.returnValue(throwError(() => 'visit not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('visit not found');
    expect(petService.getPetById).not.toHaveBeenCalled();
  });

  it('onSubmit updates the visit with the current pet and formatted date', () => {
    fixture.detectChanges();
    visitService.updateVisit.and.returnValue(of(testVisit));

    component.onSubmit({id: 1, date: new Date(2017, 10, 3) as any, description: 'neutered', pet: null});

    expect(visitService.updateVisit).toHaveBeenCalledOnceWith('1', jasmine.objectContaining({
      date: '2017-11-03',
      description: 'neutered',
      pet: testPet,
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 6]);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    fixture.detectChanges();
    visitService.updateVisit.and.returnValue(throwError(() => 'update failed'));

    component.onSubmit({...testVisit});

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
