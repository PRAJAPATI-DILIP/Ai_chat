import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  private apiUrl = 'http://127.0.0.1:8000/api/chat/';
  private apiUrl = 'https://ai-chatbot-1-o09t.onrender.com/api/chat/';

  constructor(private http: HttpClient) {}

  sendMessage(question: string): Observable<any> {
    return this.http.post<any>(this.apiUrl, {
      question: question
    });
  }
}
