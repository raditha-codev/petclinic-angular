import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../environments/environment';
import { appConfig } from './app.config';
import { WelcomeComponent } from './parts/welcome/welcome.component';
import { PageNotFoundComponent } from './parts/page-not-found/page-not-found.component';
import { OwnerListComponent } from './owners/owner-list/owner-list.component';
import { OwnerAddComponent } from './owners/owner-add/owner-add.component';
import { PetAddComponent } from './pets/pet-add/pet-add.component';
import { VisitListComponent } from './visits/visit-list/visit-list.component';
import { PettypeListComponent } from './pettypes/pettype-list/pettype-list.component';
import { VetListComponent } from './vets/vet-list/vet-list.component';
import { VetEditComponent } from './vets/vet-edit/vet-edit.component';
import { SpecialtyListComponent } from './specialties/specialty-list/specialty-list.component';

describe('appConfig routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()]
    });
  });

  const cases: [string, Type<unknown>][] = [
    ['/', WelcomeComponent],
    ['/welcome', WelcomeComponent],
    ['/owners', OwnerListComponent],
    ['/owners/add', OwnerAddComponent],
    ['/owners/1/pets/add', PetAddComponent],
    ['/visits', VisitListComponent],
    ['/pettypes', PettypeListComponent],
    ['/vets', VetListComponent],
    ['/specialties', SpecialtyListComponent],
    ['/no-such-page', PageNotFoundComponent]
  ];

  cases.forEach(([url, component]) => {
    it(`routes ${url} to ${component.name}`, async () => {
      const harness = await RouterTestingHarness.create();
      const activated = await harness.navigateByUrl(url);
      expect(activated).toBeInstanceOf(component);
    });
  });

  it('routes /vets/1/edit to VetEditComponent with resolved vet and specialties', async () => {
    const vet = {id: 1, firstName: 'James', lastName: 'Carter', specialties: []};
    const specs = [{id: 1, name: 'radiology'}];
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl('/vets/1/edit');
    await new Promise(resolve => setTimeout(resolve));
    const httpMock = TestBed.inject(HttpTestingController);
    httpMock.expectOne(environment.REST_API_URL + 'vets/1').flush(vet);
    httpMock.expectOne(environment.REST_API_URL + 'specialties').flush(specs);
    expect(await navigation).toBeInstanceOf(VetEditComponent);
    const data = TestBed.inject(Router).routerState.snapshot.root.firstChild?.data;
    expect(data).toEqual({vet, specs});
  });
});
