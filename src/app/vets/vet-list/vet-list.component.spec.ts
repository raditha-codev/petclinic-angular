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

import {VetListComponent} from './vet-list.component';
import {VetService} from '../vet.service';
import {Vet} from '../vet';

describe('VetListComponent', () => {
  let component: VetListComponent;
  let fixture: ComponentFixture<VetListComponent>;
  let vetService: jasmine.SpyObj<VetService>;
  let router: jasmine.SpyObj<Router>;
  let testVets: Vet[];

  beforeEach(waitForAsync(() => {
    vetService = jasmine.createSpyObj<VetService>('VetService', ['getVets', 'deleteVet']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      declarations: [VetListComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [
        {provide: VetService, useValue: vetService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    testVets = [
      {id: 1, firstName: 'James', lastName: 'Carter', specialties: []},
      {id: 2, firstName: 'Helen', lastName: 'Leary', specialties: [{id: 1, name: 'radiology'}]},
    ];
    vetService.getVets.and.returnValue(of(testVets));
    fixture = TestBed.createComponent(VetListComponent);
    component = fixture.componentInstance;
  });

  function clickButton(text: string, index = 0) {
    fixture.debugElement.queryAll(By.css('button'))
      .filter((b) => b.nativeElement.textContent.trim() === text)[index]
      .triggerEventHandler('click', null);
  }

  it('should create VetListComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads vets on init and marks the data as received', () => {
    fixture.detectChanges();

    expect(vetService.getVets).toHaveBeenCalledTimes(1);
    expect(component.vets).toEqual(testVets);
    expect(component.isVetDataReceived).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('radiology');
  });

  it('sets errorMessage and still marks data as received when loading fails', () => {
    vetService.getVets.and.returnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
    expect(component.isVetDataReceived).toBeTrue();
  });

  it('Delete Vet button removes the vet from the list', () => {
    vetService.deleteVet.and.returnValue(of(null));
    fixture.detectChanges();

    clickButton('Delete Vet', 0);

    expect(vetService.deleteVet).toHaveBeenCalledOnceWith('1');
    expect(component.responseStatus).toBeNull();
    expect(component.vets.map((v) => v.id)).toEqual([2]);
  });

  it('keeps the list and sets errorMessage when deletion fails', () => {
    vetService.deleteVet.and.returnValue(throwError(() => 'delete failed'));
    fixture.detectChanges();

    component.deleteVet(testVets[0]);

    expect(component.errorMessage).toBe('delete failed');
    expect(component.vets.length).toBe(2);
  });

  it('Edit Vet button navigates to the vet edit page', () => {
    fixture.detectChanges();
    clickButton('Edit Vet', 1);
    expect(router.navigate).toHaveBeenCalledWith(['/vets', 2, 'edit']);
  });

  it('Home and Add Vet buttons navigate', () => {
    fixture.detectChanges();
    clickButton('Home');
    clickButton('Add Vet');
    expect(router.navigate).toHaveBeenCalledWith(['/welcome']);
    expect(router.navigate).toHaveBeenCalledWith(['/vets/add']);
  });
});
