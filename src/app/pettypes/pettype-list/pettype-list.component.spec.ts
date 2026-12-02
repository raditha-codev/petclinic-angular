import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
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
  let pettypeService: jasmine.SpyObj<PetTypeService>;
  let router: jasmine.SpyObj<Router>;
  let testPettypes: PetType[];

  beforeEach(waitForAsync(() => {
    pettypeService = jasmine.createSpyObj<PetTypeService>('PetTypeService', ['getPetTypes', 'deletePetType']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      declarations: [PettypeListComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [FormsModule],
      providers: [
        {provide: PetTypeService, useValue: pettypeService},
        {provide: Router, useValue: router},
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    testPettypes = [{id: 1, name: 'cat'}, {id: 2, name: 'dog'}];
    pettypeService.getPetTypes.and.returnValue(of(testPettypes));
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
    expect(component.isPetTypesDataReceived).toBeTrue();
    expect(fixture.debugElement.queryAll(By.css('tbody tr')).length).toBe(2);
  });

  it('sets errorMessage and still marks data as received when loading fails', () => {
    pettypeService.getPetTypes.and.returnValue(throwError(() => 'server down'));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('server down');
    expect(component.isPetTypesDataReceived).toBeTrue();
  });

  it('Delete button removes the pet type from the list', () => {
    pettypeService.deletePetType.and.returnValue(of(null));
    fixture.detectChanges();

    clickButton('Delete', 0);

    expect(pettypeService.deletePetType).toHaveBeenCalledOnceWith('1');
    expect(component.responseStatus).toBeNull();
    expect(component.pettypes).toEqual([{id: 2, name: 'dog'}]);
  });

  it('keeps the list and sets errorMessage when deletion fails', () => {
    pettypeService.deletePetType.and.returnValue(throwError(() => 'in use'));
    fixture.detectChanges();

    component.deletePettype(testPettypes[0]);

    expect(component.errorMessage).toBe('in use');
    expect(component.pettypes.length).toBe(2);
  });

  it('onNewPettype appends the new type and hides the add form', () => {
    fixture.detectChanges();
    component.showAddPettypeComponent();
    expect(component.isInsert).toBeTrue();

    component.onNewPettype({id: 3, name: 'bird'});

    expect(component.pettypes.map((p) => p.name)).toEqual(['cat', 'dog', 'bird']);
    expect(component.isInsert).toBeFalse();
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
