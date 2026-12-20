import { ComponentFixture } from '@angular/core/testing';

export async function selectMatDatepickerDay<T>(
  fixture: ComponentFixture<T>,
  day: number
): Promise<void> {
  const toggleButton: HTMLButtonElement = fixture.nativeElement.querySelector(
    'mat-datepicker-toggle button'
  );
  toggleButton.click();
  fixture.detectChanges();
  await fixture.whenStable();

  const dayCells = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.mat-calendar-body-cell')
  );
  const targetCell = dayCells.find(
    (cell) => cell.textContent?.trim() === String(day)
  );
  expect(targetCell).toBeTruthy();
  targetCell.click();
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
