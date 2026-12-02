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
import {ActivatedRouteSnapshot, convertToParamMap, RouterStateSnapshot} from '@angular/router';
import {Observable, of} from 'rxjs';

import {VetResolver} from './vet-resolver';
import {VetService} from './vet.service';
import {Vet} from './vet';

describe('VetResolver', () => {
  let resolver: VetResolver;
  let vetService: jasmine.SpyObj<VetService>;

  const vet: Vet = {id: 3, firstName: 'Linda', lastName: 'Douglas', specialties: [{id: 2, name: 'surgery'}]};
  const route = {paramMap: convertToParamMap({id: '3'})} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    vetService = jasmine.createSpyObj<VetService>('VetService', ['getVetById']);
    TestBed.configureTestingModule({
      providers: [VetResolver, {provide: VetService, useValue: vetService}],
    });
    resolver = TestBed.inject(VetResolver);
  });

  it('delegates resolve() to VetService.getVetById() with the route id', () => {
    const vet$ = of(vet);
    vetService.getVetById.and.returnValue(vet$);

    const result = resolver.resolve(route, state);

    expect(vetService.getVetById).toHaveBeenCalledOnceWith('3');
    expect(result).toBe(vet$);
  });

  it('emits the vet returned by the service', () => {
    vetService.getVetById.and.returnValue(of(vet));
    let resolved: Vet;

    (resolver.resolve(route, state) as Observable<Vet>).subscribe((value) => (resolved = value));

    expect(resolved).toEqual(vet);
  });
});
