import { Component } from '@angular/core';
import { Chatbot } from './chatbot/chatbot';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Chatbot],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}