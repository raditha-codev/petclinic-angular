import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {SpecialtyAddComponent} from './specialty-add.component';
import {SpecialtyService} from '../specialty.service';
import {Specialty} from '../specialty';

describe('SpecialtyAddComponent', () => {
  let component: SpecialtyAddComponent;
  let fixture: ComponentFixture<SpecialtyAddComponent>;
  let specialtyService: jasmine.SpyObj<SpecialtyService>;

  beforeEach(waitForAsync(() => {
    specialtyService = jasmine.createSpyObj<SpecialtyService>('SpecialtyService', ['addSpecialty']);
    TestBed.configureTestingModule({
      declarations: [SpecialtyAddComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [{provide: SpecialtyService, useValue: specialtyService}],
    }).compileComponents();
  }));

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
    specialtyService.addSpecialty.and.returnValue(of(created));
    const emitted: Specialty[] = [];
    component.newSpeciality.subscribe((s: Specialty) => emitted.push(s));

    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#name');
    input.value = 'dentistry';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.debugElement.query(By.css('form')).nativeElement.dispatchEvent(new Event('submit'));

    expect(specialtyService.addSpecialty).toHaveBeenCalledOnceWith(jasmine.objectContaining({name: 'dentistry'}));
    expect(component.speciality).toEqual(created);
    expect(component.addedSuccess).toBeTrue();
    expect(emitted).toEqual([created]);
  });

  it('sets errorMessage and does not emit when addSpecialty fails', () => {
    specialtyService.addSpecialty.and.returnValue(throwError(() => 'duplicate name'));
    const emitSpy = spyOn(component.newSpeciality, 'emit');

    component.onSubmit({id: null, name: 'radiology'});

    expect(component.errorMessage).toBe('duplicate name');
    expect(component.addedSuccess).toBeFalse();
    expect(emitSpy).not.toHaveBeenCalled();
  });
});
