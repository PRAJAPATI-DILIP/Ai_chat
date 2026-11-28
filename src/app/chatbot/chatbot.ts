
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../chatbot.service';

export interface Message {
  id: number;
  sender: 'user' | 'bot';
  text: string;
  images: string[];
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chatbot {

  constructor(private chatbotService: ChatbotService) {}

  inputText = signal('');
  stagedImages = signal<string[]>([]);

  messages = signal<Message[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi! Send a message or attach an image.',
      images: []
    },
  ]);

  // Select images
  onFileChange(event: Event): void {
    const files = (event.target as HTMLInputElement).files;

    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.stagedImages.update(list => [
            ...list,
            reader.result as string
          ]);
        }
      };

      reader.readAsDataURL(file);
    });
  }

  // Remove selected image
  removeImage(index: number): void {
    this.stagedImages.update(list =>
      list.filter((_, i) => i !== index)
    );
  }

  // Send message to AI
  send(): void {

    const text = this.inputText().trim();
    const images = this.stagedImages();

    if (!text && images.length === 0) return;

    // Display user message
    this.messages.update(m => [
      ...m,
      {
        id: Date.now(),
        sender: 'user',
        text,
        images
      }
    ]);

    // Clear input
    this.inputText.set('');
    this.stagedImages.set([]);

    // Current Python backend supports text only
    if (!text) {
      this.messages.update(m => [
        ...m,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Image-only messages are not supported yet.',
          images: []
        }
      ]);

      return;
    }

    // Call Python FastAPI
    this.chatbotService.sendMessage(text).subscribe({

      next: (response) => {

        this.messages.update(m => [
          ...m,
          {
            id: Date.now(),
            sender: 'bot',
            text: response.answer,
            images: []
          }
        ]);

      },

      error: (error) => {

        console.error('Chatbot API error:', error);

        this.messages.update(m => [
          ...m,
          {
            id: Date.now(),
            sender: 'bot',
            text: 'Sorry, could not connect to the Python server.',
            images: []
          }
        ]);

      }

    });
  }
}
