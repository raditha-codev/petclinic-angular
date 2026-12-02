import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { WelcomeComponent } from './parts/welcome/welcome.component';
import { PageNotFoundComponent } from './parts/page-not-found/page-not-found.component';
import { OwnerListComponent } from './owners/owner-list/owner-list.component';
import { OwnerAddComponent } from './owners/owner-add/owner-add.component';
import { PetAddComponent } from './pets/pet-add/pet-add.component';
import { VisitListComponent } from './visits/visit-list/visit-list.component';
import { PettypeListComponent } from './pettypes/pettype-list/pettype-list.component';
import { VetListComponent } from './vets/vet-list/vet-list.component';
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
});
