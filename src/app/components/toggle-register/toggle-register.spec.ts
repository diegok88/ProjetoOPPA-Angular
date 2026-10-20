import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleRegister } from './toggle-register';

describe('ToggleRegister', () => {
  let component: ToggleRegister;
  let fixture: ComponentFixture<ToggleRegister>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleRegister],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleRegister);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
