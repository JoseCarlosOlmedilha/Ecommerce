import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscarPorEstado } from './buscar-por-estado';

describe('BuscarPorEstado', () => {
  let component: BuscarPorEstado;
  let fixture: ComponentFixture<BuscarPorEstado>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscarPorEstado]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscarPorEstado);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
