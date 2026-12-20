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
import {FormsModule, NgForm} from '@angular/forms';
import {By} from '@angular/platform-browser';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {ActivatedRoute, Router} from '@angular/router';
import {provideMomentDateAdapter} from '@angular/material-moment-adapter';
import {MatDatepickerModule} from '@angular/material/datepicker';
import moment from 'moment';
import {of, throwError} from 'rxjs';

import {MY_DATE_FORMATS} from '../../app.config';
import {selectMatDatepickerDay} from '../../testing/datepicker-test-helper';
import {VisitAddComponent} from './visit-add.component';
import {VisitService} from '../visit.service';
import {Visit} from '../visit';
import {PetService} from '../../pets/pet.service';
import {Pet} from '../../pets/pet';
import {OwnerService} from '../../owners/owner.service';
import {Owner} from '../../owners/owner';

// Router params are strings, even where the service signature says number.
const routeId = '1';

describe('VisitAddComponent', () => {
  let component: VisitAddComponent;
  let fixture: ComponentFixture<VisitAddComponent>;
  let visitService: {addVisit: ReturnType<typeof vi.fn>};
  let petService: {getPetById: ReturnType<typeof vi.fn>};
  let ownerService: {getOwnerById: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  let testPet: Pet;

  const owner: Owner = {
    id: 6,
    firstName: 'George',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: null,
  };

  beforeEach(async () => {
    testPet = {
      id: 1,
      name: 'Leo',
      birthDate: '2010-09-07',
      type: {id: 1, name: 'cat'},
      ownerId: 6,
      owner: null,
      visits: [],
    };
    visitService = {addVisit: vi.fn()};
    petService = {getPetById: vi.fn()};
    ownerService = {getOwnerById: vi.fn()};
    router = {navigate: vi.fn()};
    petService.getPetById.mockReturnValue(of(testPet));
    ownerService.getOwnerById.mockReturnValue(of(owner));

    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, MatDatepickerModule, VisitAddComponent],
      providers: [
        provideAnimationsAsync('noop'),
        provideMomentDateAdapter(MY_DATE_FORMATS),
        {provide: VisitService, useValue: visitService},
        {provide: PetService, useValue: petService},
        {provide: OwnerService, useValue: ownerService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: routeId}}, parent: null}},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VisitAddComponent);
    component = fixture.componentInstance;
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('should create VisitAddComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the pet and its owner on init', () => {
    fixture.detectChanges();

    expect(petService.getPetById).toHaveBeenCalledExactlyOnceWith(routeId as unknown as number);
    expect(ownerService.getOwnerById).toHaveBeenCalledExactlyOnceWith(6);
    expect(component.currentPet).toEqual(testPet);
    expect(component.visit.pet).toEqual(testPet);
    expect(component.currentPetType).toEqual({id: 1, name: 'cat'});
    expect(component.currentOwner).toEqual(owner);
  });

  it('sets errorMessage when loading the pet fails', () => {
    petService.getPetById.mockReturnValue(throwError(() => 'pet not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('pet not found');
    expect(ownerService.getOwnerById).not.toHaveBeenCalled();
  });

  it('onSubmit adds the visit with a formatted date and navigates to the owner', () => {
    fixture.detectChanges();
    const saved = {id: 9, date: '2024-05-02', description: 'checkup', pet: testPet} as Visit;
    visitService.addVisit.mockReturnValue(of(saved));

    component.onSubmit({id: 99, date: new Date(2024, 4, 2) as any, description: 'checkup', pet: testPet});

    expect(visitService.addVisit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: null,
      date: '2024-05-02',
      description: 'checkup',
    }));
    expect(component.visit).toEqual(saved);
    expect(component.addedSuccess).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 6]);
  });

  it('Add Visit button submits the form with the loaded pet', async () => {
    visitService.addVisit.mockReturnValue(of({id: 9} as Visit));
    fixture.detectChanges();
    await fixture.whenStable();
    component.visit.date = new Date(2024, 4, 2) as any;
    component.visit.description = 'checkup';
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button[type="submit"]').click();

    expect(visitService.addVisit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: null,
      date: '2024-05-02',
      description: 'checkup',
      pet: testPet,
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 6]);
  });

  it('opens the MatDatepicker, selects a date, submits formatted value, and navigates to the owner', async () => {
    const expectedDate = moment().date(15);
    visitService.addVisit.mockReturnValue(of({id: 10} as Visit));
    fixture.detectChanges();
    await fixture.whenStable();

    await selectMatDatepickerDay(fixture, 15);

    const dateInput: HTMLInputElement = fixture.nativeElement.querySelector('input[name="date"]');
    expect(dateInput.value).toBe(expectedDate.format('YYYY/MM/DD'));

    const ngForm = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    expect(moment(ngForm.value.date).format('YYYY-MM-DD')).toBe(expectedDate.format('YYYY-MM-DD'));

    const descriptionInput: HTMLInputElement = fixture.nativeElement.querySelector('#description');
    descriptionInput.value = 'annual checkup';
    descriptionInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(submitButton.disabled).toBe(false);
    submitButton.click();

    expect(visitService.addVisit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: null,
      date: expectedDate.format('YYYY-MM-DD'),
      description: 'annual checkup',
      pet: testPet,
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 6]);
  });

  it('onSubmit sets errorMessage and does not navigate when addVisit fails', () => {
    fixture.detectChanges();
    visitService.addVisit.mockReturnValue(throwError(() => 'invalid visit'));

    component.onSubmit({date: '2024-05-02', description: 'checkup'} as Visit);

    expect(component.errorMessage).toBe('invalid visit');
    expect(component.addedSuccess).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
