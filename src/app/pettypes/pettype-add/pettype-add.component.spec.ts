import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {PettypeAddComponent} from './pettype-add.component';
import {PetTypeService} from '../pettype.service';
import {PetType} from '../pettype';

describe('PettypeAddComponent', () => {
  let component: PettypeAddComponent;
  let fixture: ComponentFixture<PettypeAddComponent>;
  let pettypeService: jasmine.SpyObj<PetTypeService>;

  beforeEach(waitForAsync(() => {
    pettypeService = jasmine.createSpyObj<PetTypeService>('PetTypeService', ['addPetType']);
    TestBed.configureTestingModule({
      declarations: [PettypeAddComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [{provide: PetTypeService, useValue: pettypeService}],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PettypeAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create PettypeAddComponent', () => {
    expect(component).toBeTruthy();
  });

  it('submits the entered name and emits the created pet type', async () => {
    const created: PetType = {id: 5, name: 'hamster'};
    pettypeService.addPetType.and.returnValue(of(created));
    const emitted: PetType[] = [];
    component.newPetType.subscribe((p: PetType) => emitted.push(p));

    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#name');
    input.value = 'hamster';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.debugElement.query(By.css('form')).nativeElement.dispatchEvent(new Event('submit'));

    expect(pettypeService.addPetType).toHaveBeenCalledOnceWith(jasmine.objectContaining({id: null, name: 'hamster'}));
    expect(component.pettype).toEqual(created);
    expect(emitted).toEqual([created]);
  });

  it('sets errorMessage and does not emit when addPetType fails', () => {
    pettypeService.addPetType.and.returnValue(throwError(() => 'duplicate name'));
    const emitSpy = spyOn(component.newPetType, 'emit');

    component.onSubmit({id: 1, name: 'cat'});

    expect(component.errorMessage).toBe('duplicate name');
    expect(emitSpy).not.toHaveBeenCalled();
  });
});
