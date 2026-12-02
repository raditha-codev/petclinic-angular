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
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {PetListComponent} from './pet-list.component';
import {PetService} from '../pet.service';
import {Pet} from '../pet';
import {VisitListComponent} from '../../visits/visit-list/visit-list.component';

describe('PetListComponent', () => {
  let component: PetListComponent;
  let fixture: ComponentFixture<PetListComponent>;
  let petService: jasmine.SpyObj<PetService>;
  let router: jasmine.SpyObj<Router>;
  let inputPet: Pet;

  beforeEach(waitForAsync(() => {
    petService = jasmine.createSpyObj<PetService>('PetService', ['deletePet']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, PetListComponent],
      providers: [
        {provide: PetService, useValue: petService},
        {provide: Router, useValue: router},
      ],
    })
      .overrideComponent(PetListComponent, {
        remove: {imports: [VisitListComponent]},
        add: {schemas: [CUSTOM_ELEMENTS_SCHEMA]},
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PetListComponent);
    component = fixture.componentInstance;
    inputPet = {
      id: 1,
      name: 'Leo',
      birthDate: '2010-09-07',
      type: {id: 1, name: 'cat'},
      ownerId: 1,
      owner: null,
      visits: [],
    };
    component.pet = inputPet;
    fixture.detectChanges();
  });

  function clickButton(text: string) {
    fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === text)
      .triggerEventHandler('click', null);
  }

  it('should create PetListComponent', () => {
    expect(component).toBeTruthy();
  });

  it('Delete Pet button deletes the pet and clears it', () => {
    petService.deletePet.and.returnValue(of(null));

    clickButton('Delete Pet');

    expect(petService.deletePet).toHaveBeenCalledOnceWith('1');
    expect(component.deleteSuccess).toBeTrue();
    expect(component.pet).toEqual({} as Pet);
  });

  it('sets errorMessage and keeps the pet when deletion fails', () => {
    petService.deletePet.and.returnValue(throwError(() => 'delete failed'));

    component.deletePet(inputPet);

    expect(component.errorMessage).toBe('delete failed');
    expect(component.deleteSuccess).toBeFalse();
    expect(component.pet).toBe(inputPet);
  });

  it('Edit Pet button navigates to the pet edit page', () => {
    clickButton('Edit Pet');
    expect(router.navigate).toHaveBeenCalledWith(['/pets', 1, 'edit']);
  });

  it('Add Visit button navigates to the add visit page', () => {
    clickButton('Add Visit');
    expect(router.navigate).toHaveBeenCalledWith(['/pets', 1, 'visits', 'add']);
  });
});
