import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleSup } from './toggle-sup';

describe('ToggleSup', () => {
  let component: ToggleSup;
  let fixture: ComponentFixture<ToggleSup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleSup],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleSup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
