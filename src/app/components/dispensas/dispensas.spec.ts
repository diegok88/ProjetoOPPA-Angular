import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dispensas } from './dispensas';

describe('Dispensas', () => {
  let component: Dispensas;
  let fixture: ComponentFixture<Dispensas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dispensas],
    }).compileComponents();

    fixture = TestBed.createComponent(Dispensas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
