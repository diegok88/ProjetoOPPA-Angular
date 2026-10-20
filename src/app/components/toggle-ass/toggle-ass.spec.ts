import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleAss } from './toggle-ass';

describe('ToggleAss', () => {
  let component: ToggleAss;
  let fixture: ComponentFixture<ToggleAss>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleAss],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleAss);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
