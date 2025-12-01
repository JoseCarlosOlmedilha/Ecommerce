import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarTodosProdutos } from './listar-todos-produtos';

describe('ListarTodosProdutos', () => {
  let component: ListarTodosProdutos;
  let fixture: ComponentFixture<ListarTodosProdutos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListarTodosProdutos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarTodosProdutos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
