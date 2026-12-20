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
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, provideRouter, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {OwnerEditComponent} from './owner-edit.component';
import {OwnerService} from '../owner.service';
import {Owner} from '../owner';

// Router params are strings, even where the service signature says number.
const routeId = '1';

describe('OwnerEditComponent', () => {
  let component: OwnerEditComponent;
  let fixture: ComponentFixture<OwnerEditComponent>;
  let ownerService: {getOwnerById: ReturnType<typeof vi.fn>; updateOwner: ReturnType<typeof vi.fn>};
  let router: Router;

  const owner: Owner = {
    id: 1,
    firstName: 'James',
    lastName: 'Carter',
    address: '110 W. Liberty St.',
    city: 'Madison',
    telephone: '6085551023',
    pets: [],
  };

  beforeEach(async () => {
    ownerService = {getOwnerById: vi.fn(), updateOwner: vi.fn()};
    ownerService.getOwnerById.mockReturnValue(of(owner));
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, OwnerEditComponent],
      providers: [
        provideRouter([]),
        {provide: OwnerService, useValue: ownerService},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: routeId}}}},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OwnerEditComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create OwnerEditComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the owner from the route id on init', () => {
    fixture.detectChanges();

    expect(ownerService.getOwnerById).toHaveBeenCalledExactlyOnceWith(routeId as unknown as number);
    expect(component.owner).toEqual(owner);
  });

  it('shows the error message when loading the owner fails', () => {
    ownerService.getOwnerById.mockReturnValue(throwError(() => 'owner not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('owner not found');
    const alert = fixture.debugElement.query(By.css('.alert-danger'));
    expect(alert.nativeElement.textContent).toContain('owner not found');
  });

  it('back button navigates to the owner detail page', () => {
    fixture.detectChanges();

    fixture.debugElement.queryAll(By.css('button'))[0].triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('submits the form to OwnerService.updateOwner and navigates to the owner detail', async () => {
    ownerService.updateOwner.mockReturnValue(of(owner));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    vi.spyOn(component, 'onSubmit');

    fixture.nativeElement.querySelector('button[type="submit"]').click();

    expect(component.onSubmit).toHaveBeenCalled();
    expect(ownerService.updateOwner).toHaveBeenCalledWith(routeId, expect.objectContaining({id: 1, firstName: 'James', lastName: 'Carter'}));
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('onSubmit updates the owner and clears any previous error', () => {
    ownerService.updateOwner.mockReturnValue(of(owner));
    fixture.detectChanges();
    component.errorMessage = 'stale error';

    component.onSubmit(owner);

    expect(ownerService.updateOwner).toHaveBeenCalledExactlyOnceWith(routeId, owner);
    expect(component.errorMessage).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/owners', 1]);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    ownerService.updateOwner.mockReturnValue(throwError(() => 'update failed'));
    fixture.detectChanges();

    component.onSubmit(owner);

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
