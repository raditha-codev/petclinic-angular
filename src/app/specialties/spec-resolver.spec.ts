/*
 *
 *  * Copyright 2016-2018 the original author or authors.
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

import {TestBed} from '@angular/core/testing';
import {Observable, of} from 'rxjs';

import {SpecResolver} from './spec-resolver';
import {SpecialtyService} from './specialty.service';
import {Specialty} from './specialty';

describe('SpecResolver', () => {
  let resolver: SpecResolver;
  let specialtyService: jasmine.SpyObj<SpecialtyService>;

  const specialties: Specialty[] = [{id: 1, name: 'radiology'}, {id: 2, name: 'surgery'}];

  beforeEach(() => {
    specialtyService = jasmine.createSpyObj<SpecialtyService>('SpecialtyService', ['getSpecialties']);
    TestBed.configureTestingModule({
      providers: [SpecResolver, {provide: SpecialtyService, useValue: specialtyService}],
    });
    resolver = TestBed.inject(SpecResolver);
  });

  it('delegates resolve() to SpecialtyService.getSpecialties()', () => {
    const specialties$ = of(specialties);
    specialtyService.getSpecialties.and.returnValue(specialties$);

    const result = resolver.resolve();

    expect(specialtyService.getSpecialties).toHaveBeenCalledTimes(1);
    expect(result).toBe(specialties$);
  });

  it('emits the specialties returned by the service', () => {
    specialtyService.getSpecialties.and.returnValue(of(specialties));
    let resolved: Specialty[];

    (resolver.resolve() as Observable<Specialty[]>).subscribe((value) => (resolved = value));

    expect(resolved).toEqual(specialties);
  });
});
