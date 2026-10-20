import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstadoAtivo } from './estado-ativo';

describe('EstadoAtivo', () => {
  let component: EstadoAtivo;
  let fixture: ComponentFixture<EstadoAtivo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstadoAtivo],
    }).compileComponents();

    fixture = TestBed.createComponent(EstadoAtivo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
