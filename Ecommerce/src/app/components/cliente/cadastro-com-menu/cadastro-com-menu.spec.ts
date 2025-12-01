import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CadastroComMenu } from './cadastro-com-menu';

describe('CadastroComMenu', () => {
  let component: CadastroComMenu;
  let fixture: ComponentFixture<CadastroComMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroComMenu]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CadastroComMenu);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
