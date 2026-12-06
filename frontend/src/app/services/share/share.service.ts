import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '@environments/environment';

@Service()
export class ShareService {
  private readonly http = inject(HttpClient);

  getReceived() {
    return this.http.get<any[]>(`${environment.apiUrl}/shares/received`);
  }

  share(postId: string, toUsername: string) {
    return this.http.post<any>(`${environment.apiUrl}/shares`, {
      postId,
      toUsername,
    });
  }
}
