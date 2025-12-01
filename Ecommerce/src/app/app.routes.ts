import { Routes } from "@angular/router";
import { LoginComponent } from "./components/layout/login/login";
import { Principal } from "./components/layout/principal/principal";
import { ProdutoCadastroComponent } from '../app/components/produtos/cadastrar-produto/cadastrar-produto';
import { Cadastro } from "./components/cliente/cadastro/cadastro";
import { CadastroComMenu } from "./components/cliente/cadastro-com-menu/cadastro-com-menu";
import { PaginaInicialComponent } from "./components/pagina-inicial/pagina-inicial";
import { authGuard } from "./guards/authGuard";
import { EditarPerfilComponent } from './components/cliente/editar-perfil/editar-perfil';
import { ListarClientesComponent } from './components/cliente/listar-clientes/listar-clientes';
import { BuscarPorEstadoComponent } from './components/cliente/buscar-por-estado/buscar-por-estado'; // 👈 ADICIONE
import { EditarProdutoComponent } from './components/produtos/editar-produto/editar-produto';
import { ListarProdutosComponent } from './components/produtos/listar-produtos/listar-produtos';
import { ListarTodosProdutosComponent } from './components/produtos/listar-todos-produtos/listar-todos-produtos';


export const routes: Routes = [
    { path: "", redirectTo: "login", pathMatch: 'full' },
    { path: "login", component: LoginComponent },
    { path: "cadastro", component: Cadastro },
    { 
        path: "", 
        component: Principal,
        canActivate: [authGuard],
        children: [
            { path: "pagina-inicial", component: PaginaInicialComponent },
            { path: "editar-perfil", component: EditarPerfilComponent },
            
            // CLIENTES
            { path: "clientes/listar", component: ListarClientesComponent },
            { path: "clientes/buscar-por-estado", component: BuscarPorEstadoComponent },

          // 👇 CADASTRO COM MENU (dentro do Principal, com autenticação)
            { path: "cadastro-com-menu", component: CadastroComMenu },
            // PRODUTOS
            { path: "produtos", component: ListarTodosProdutosComponent },
            { path: 'produtos/listar', component: ListarProdutosComponent },
            { path: 'produtos/cadastrar', component: ProdutoCadastroComponent },  // ← MINÚSCULA
            { path: 'produtos/editar/:id', component: EditarProdutoComponent },
            
            // Redirect padrão
            { path: 'produtos', redirectTo: 'produtos/listar', pathMatch: 'full' }
        ]
    }
];
