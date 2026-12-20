import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {PettypeEditComponent} from './pettype-edit.component';
import {PetTypeService} from '../pettype.service';
import {PetType} from '../pettype';

describe('PettypeEditComponent', () => {
  let component: PettypeEditComponent;
  let fixture: ComponentFixture<PettypeEditComponent>;
  let pettypeService: {getPetTypeById: ReturnType<typeof vi.fn>; updatePetType: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  const testPettype: PetType = {id: 1, name: 'cat'};

  beforeEach(async () => {
    pettypeService = {getPetTypeById: vi.fn(), updatePetType: vi.fn()};
    pettypeService.getPetTypeById.mockReturnValue(of(testPettype));
    router = {navigate: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, PettypeEditComponent],
      providers: [
        {provide: PetTypeService, useValue: pettypeService},
        {provide: Router, useValue: router},
        {provide: ActivatedRoute, useValue: {snapshot: {params: {id: '1'}}}},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PettypeEditComponent);
    component = fixture.componentInstance;
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('should create PettypeEditComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the pet type from the route id on init', () => {
    fixture.detectChanges();

    expect(pettypeService.getPetTypeById).toHaveBeenCalledExactlyOnceWith('1');
    expect(component.pettype).toEqual(testPettype);
  });

  it('sets errorMessage when loading fails', () => {
    pettypeService.getPetTypeById.mockReturnValue(throwError(() => 'not found'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('not found');
  });

  it('onSubmit updates the pet type and navigates back to the list', () => {
    pettypeService.updatePetType.mockReturnValue(of(testPettype));
    fixture.detectChanges();

    component.onSubmit({id: 1, name: 'kitten'});

    expect(pettypeService.updatePetType).toHaveBeenCalledExactlyOnceWith('1', {id: 1, name: 'kitten'});
    expect(router.navigate).toHaveBeenCalledWith(['/pettypes']);
  });

  it('onSubmit sets errorMessage and does not navigate when the update fails', () => {
    pettypeService.updatePetType.mockReturnValue(throwError(() => 'update failed'));
    fixture.detectChanges();

    component.onSubmit({id: 1, name: 'kitten'});

    expect(component.errorMessage).toBe('update failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Cancel button navigates back to the list', () => {
    fixture.detectChanges();
    fixture.debugElement.queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.trim() === 'Cancel')
      .triggerEventHandler('click', null);

    expect(router.navigate).toHaveBeenCalledWith(['/pettypes']);
  });
});
