import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {of, throwError} from 'rxjs';

import {SpecialtyAddComponent} from './specialty-add.component';
import {SpecialtyService} from '../specialty.service';
import {Specialty} from '../specialty';

describe('SpecialtyAddComponent', () => {
  let component: SpecialtyAddComponent;
  let fixture: ComponentFixture<SpecialtyAddComponent>;
  let specialtyService: {addSpecialty: ReturnType<typeof vi.fn>};

  beforeEach(async () => {
    specialtyService = {addSpecialty: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, SpecialtyAddComponent],
      providers: [{provide: SpecialtyService, useValue: specialtyService}],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecialtyAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create SpecialtyAddComponent', () => {
    expect(component).toBeTruthy();
  });

  it('submits the entered name and emits the created specialty', async () => {
    const created: Specialty = {id: 4, name: 'dentistry'};
    specialtyService.addSpecialty.mockReturnValue(of(created));
    const emitted: Specialty[] = [];
    component.newSpeciality.subscribe((s: Specialty) => emitted.push(s));

    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#name');
    input.value = 'dentistry';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[type="submit"]').click();

    expect(specialtyService.addSpecialty).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({name: 'dentistry'}));
    expect(component.speciality).toEqual(created);
    expect(component.addedSuccess).toBe(true);
    expect(emitted).toEqual([created]);
  });

  it('sets errorMessage and does not emit when addSpecialty fails', () => {
    specialtyService.addSpecialty.mockReturnValue(throwError(() => 'duplicate name'));
    const emitSpy = vi.spyOn(component.newSpeciality, 'emit');

    component.onSubmit({id: null, name: 'radiology'});

    expect(component.errorMessage).toBe('duplicate name');
    expect(component.addedSuccess).toBe(false);
    expect(emitSpy).not.toHaveBeenCalled();
  });
});
