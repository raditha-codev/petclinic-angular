import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {By} from '@angular/platform-browser';
import {of, throwError} from 'rxjs';

import {PettypeListComponent} from './pettype-list.component';
import {PetTypeService} from '../pettype.service';
import {PetType} from '../pettype';

describe('PettypeListComponent', () => {
  let component: PettypeListComponent;
  let fixture: ComponentFixture<PettypeListComponent>;
  let pettypeService: {getPetTypes: ReturnType<typeof vi.fn>; deletePetType: ReturnType<typeof vi.fn>};
  let router: {navigate: ReturnType<typeof vi.fn>};
  let testPettypes: PetType[];

  beforeEach(async () => {
    pettypeService = {getPetTypes: vi.fn(), deletePetType: vi.fn()};
    router = {navigate: vi.fn()};
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule, PettypeListComponent],
      providers: [
        {provide: PetTypeService, useValue: pettypeService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    testPettypes = [{id: 1, name: 'cat'}, {id: 2, name: 'dog'}];
    pettypeService.getPetTypes.mockReturnValue(of(testPettypes));
    fixture = TestBed.createComponent(PettypeListComponent);
    component = fixture.componentInstance;
  });

  function clickButton(text: string, index = 0) {
    fixture.debugElement.queryAll(By.css('button'))
      .filter((b) => b.nativeElement.textContent.trim() === text)[index]
      .triggerEventHandler('click', null);
  }

  it('should create PettypeListComponent', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads and renders pet types on init', () => {
    fixture.detectChanges();

    expect(pettypeService.getPetTypes).toHaveBeenCalledTimes(1);
    expect(component.pettypes).toEqual(testPettypes);
    expect(component.isPetTypesDataReceived).toBe(true);
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(2);
  });

  it('sets errorMessage and still marks data as received when loading fails', () => {
    pettypeService.getPetTypes.mockReturnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
    expect(component.isPetTypesDataReceived).toBe(true);
  });

  it('Delete button removes the pet type from the list', () => {
    pettypeService.deletePetType.mockReturnValue(of(null));
    fixture.detectChanges();

    clickButton('Delete', 0);

    expect(pettypeService.deletePetType).toHaveBeenCalledExactlyOnceWith('1');
    expect(component.responseStatus).toBeNull();
    expect(component.pettypes).toEqual([{id: 2, name: 'dog'}]);
  });

  it('keeps the list and sets errorMessage when deletion fails', () => {
    pettypeService.deletePetType.mockReturnValue(throwError(() => 'in use'));
    fixture.detectChanges();

    component.deletePettype(testPettypes[0]);

    expect(component.errorMessage).toBe('in use');
    expect(component.pettypes.length).toBe(2);
  });

  it('onNewPettype appends the new type and hides the add form', () => {
    fixture.detectChanges();
    component.showAddPettypeComponent();
    expect(component.isInsert).toBe(true);

    component.onNewPettype({id: 3, name: 'bird'});

    expect(component.pettypes.map((p) => p.name)).toEqual(['cat', 'dog', 'bird']);
    expect(component.isInsert).toBe(false);
  });

  it('Edit button navigates to the pet type edit page', () => {
    fixture.detectChanges();
    clickButton('Edit', 1);
    expect(router.navigate).toHaveBeenCalledWith(['/pettypes', '2', 'edit']);
  });

  it('Home button navigates to the welcome page', () => {
    fixture.detectChanges();
    clickButton('Home');
    expect(router.navigate).toHaveBeenCalledWith(['/welcome']);
  });
});
