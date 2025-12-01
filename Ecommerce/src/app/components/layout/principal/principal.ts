import { Component } from '@angular/core';
import { MenuComponent } from "../menu/menu";
import { RouterOutlet } from "@angular/router";
@Component({
  selector: 'app-principal',
  imports: [MenuComponent, RouterOutlet],
  templateUrl: './principal.html',
  styleUrl: './principal.scss',
})
export class Principal {

}
