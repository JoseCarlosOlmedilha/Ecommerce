import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditarCadastro } from './editar-cadastro';

describe('EditarCadastro', () => {
  let component: EditarCadastro;
  let fixture: ComponentFixture<EditarCadastro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarCadastro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditarCadastro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
