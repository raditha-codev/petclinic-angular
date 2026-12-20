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
import {ActivatedRoute, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {provideMomentDateAdapter} from '@angular/material-moment-adapter';
import {MatDatepickerModule} from '@angular/material/datepicker';
import moment from 'moment';
import {of, throwError} from 'rxjs';

import {MY_DATE_FORMATS} from '../../app.config';
import {selectMatDatepickerDay} from '../../testing/datepicker-test-helper';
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
  let petService: {addPet: ReturnType<typeof vi.fn>};
  let ownerService: {getOwnerById: ReturnType<typeof vi.fn>};
  let petTypeService: {getPetTypes: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};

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

  beforeEach(async () => {
    petService = {addPet: vi.fn()};
    ownerService = {getOwnerById: vi.fn()};
    petTypeService = {getPetTypes: vi.fn()};
    router = {navigate: vi.fn()};
    ownerService.getOwnerById.mockReturnValue(of(owner));
    petTypeService.getPetTypes.mockReturnValue(of(petTypes));

    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, MatDatepickerModule, PetAddComponent],
      providers: [
        provideAnimationsAsync('noop'),
        provideMomentDateAdapter(MY_DATE_FORMATS),
        {provide: PetService, useValue: petService},
        {provide: OwnerService, useValue: ownerService},
        {provide: PetTypeService, useValue: petTypeService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: routeId}}}},
      ],
    }).compileComponents();
  });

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
    expect(ownerService.getOwnerById).toHaveBeenCalledExactlyOnceWith(routeId as unknown as number);
    expect(component.petTypes).toEqual(petTypes);
    expect(component.currentOwner).toEqual(owner);
  });

  it('sets errorMessage when loading pet types fails', () => {
    petTypeService.getPetTypes.mockReturnValue(throwError(() => 'pet types unavailable'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('pet types unavailable');
  });

  it('sets errorMessage when loading the owner fails', () => {
    ownerService.getOwnerById.mockReturnValue(throwError(() => 'owner not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('owner not found');
  });

  it('onSubmit adds the pet for the current owner with a formatted birth date', () => {
    fixture.detectChanges();
    const saved = {id: 7, name: 'Leo'} as Pet;
    petService.addPet.mockReturnValue(of(saved));
    const pet = {id: 99, name: 'Leo', birthDate: new Date(2020, 0, 15) as any, type: petTypes[0]} as Pet;

    component.onSubmit(pet);

    expect(petService.addPet).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: null,
      name: 'Leo',
      birthDate: '2020-01-15',
      owner,
    }));
    expect(component.pet).toEqual(saved);
    expect(component.addedSuccess).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('onSubmit sets errorMessage and does not navigate when addPet fails', () => {
    fixture.detectChanges();
    petService.addPet.mockReturnValue(throwError(() => 'invalid pet'));

    component.onSubmit({name: 'Leo', birthDate: '2020-01-15'} as Pet);

    expect(component.errorMessage).toBe('invalid pet');
    expect(component.addedSuccess).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Back button navigates to the owner detail page', () => {
    fixture.detectChanges();
    const back = fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.includes('Back'));

    back.triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('opens the MatDatepicker, selects a birth date, submits formatted value, and navigates to the owner', async () => {
    const expectedDate = moment().date(15);
    const saved = {id: 8, name: 'Bella'} as Pet;
    petService.addPet.mockReturnValue(of(saved));
    fixture.detectChanges();
    await fixture.whenStable();

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector('#name');
    nameInput.value = 'Bella';
    nameInput.dispatchEvent(new Event('input'));

    const typeSelect: HTMLSelectElement = fixture.nativeElement.querySelector('#type');
    typeSelect.value = typeSelect.options[1].value;
    typeSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    await selectMatDatepickerDay(fixture, 15);

    const birthDateInput: HTMLInputElement = fixture.nativeElement.querySelector('input[name="birthDate"]');
    expect(birthDateInput.value).toBe(expectedDate.format('YYYY/MM/DD'));

    const ngForm = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    expect(moment(ngForm.value.birthDate).format('YYYY-MM-DD')).toBe(expectedDate.format('YYYY-MM-DD'));

    const submitButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
    expect(submitButton.disabled).toBe(false);
    submitButton.click();

    expect(petService.addPet).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      id: null,
      name: 'Bella',
      birthDate: expectedDate.format('YYYY-MM-DD'),
      type: petTypes[1],
      owner,
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });
});
