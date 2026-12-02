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
import {provideRouter, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {OwnerAddComponent} from './owner-add.component';
import {OwnerService} from '../owner.service';
import {Owner} from '../owner';

describe('OwnerAddComponent', () => {
  let component: OwnerAddComponent;
  let fixture: ComponentFixture<OwnerAddComponent>;
  let ownerService: jasmine.SpyObj<OwnerService>;
  let router: Router;

  const savedOwner: Owner = {
    id: 11,
    firstName: 'George',
    lastName: 'Franklin',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: [],
  };

  beforeEach(waitForAsync(() => {
    ownerService = jasmine.createSpyObj<OwnerService>('OwnerService', ['addOwner']);
    TestBed.configureTestingModule({
      declarations: [OwnerAddComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [provideRouter([]), {provide: OwnerService, useValue: ownerService}],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OwnerAddComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    fixture.detectChanges();
  });

  function setInput(selector: string, value: string) {
    const input: HTMLInputElement = fixture.nativeElement.querySelector(selector);
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function fillValidForm() {
    setInput('#firstName', 'George');
    setInput('#lastName', 'Franklin');
    setInput('#address', '110 W. Liberty St.');
    setInput('#city', 'Madison');
    setInput('#telephone', '6085551023');
  }

  function submitButton(): HTMLButtonElement {
    return fixture.debugElement.queryAll(By.css('button'))[1].nativeElement;
  }

  it('should create OwnerAddComponent', () => {
    expect(component).toBeTruthy();
  });

  it('back button navigates to the owners list', () => {
    fixture.debugElement.queryAll(By.css('button'))[0].triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/owners']);
  });

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('keeps the submit button disabled while the form is empty', async () => {
    await settle();

    expect(submitButton().disabled).toBeTrue();
  });

  it('keeps the submit button disabled when the telephone is not numeric', async () => {
    await settle();
    fillValidForm();
    setInput('#telephone', 'abc');
    await settle();

    expect(submitButton().disabled).toBeTrue();
  });

  it('submits the form to OwnerService.addOwner and navigates to the owners list', async () => {
    ownerService.addOwner.and.returnValue(of(savedOwner));
    await settle();
    fillValidForm();
    await settle();
    expect(submitButton().disabled).toBeFalse();

    fixture.debugElement.query(By.css('form')).nativeElement.dispatchEvent(new Event('submit'));

    expect(ownerService.addOwner).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      id: null,
      firstName: 'George',
      lastName: 'Franklin',
      address: '110 W. Liberty St.',
      city: 'Madison',
      telephone: '6085551023',
    }));
    expect(component.owner).toEqual(savedOwner);
    expect(router.navigate).toHaveBeenCalledWith(['/owners']);
  });

  it('sets errorMessage and stays on the page when addOwner fails', () => {
    ownerService.addOwner.and.returnValue(throwError(() => 'server returned code 400'));

    component.onSubmit({firstName: 'George'} as Owner);

    expect(component.errorMessage).toBe('server returned code 400');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
