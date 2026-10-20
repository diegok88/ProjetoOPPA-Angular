import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleAdm } from './toggle-adm';

describe('ToggleAdm', () => {
  let component: ToggleAdm;
  let fixture: ComponentFixture<ToggleAdm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleAdm],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleAdm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
