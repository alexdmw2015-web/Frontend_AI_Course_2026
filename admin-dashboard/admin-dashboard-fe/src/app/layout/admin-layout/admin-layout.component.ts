import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LucidePackage } from '@lucide/angular';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, LucidePackage],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {}
