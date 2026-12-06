import { Component, effect, inject, input, model, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from '@openng/optimus-ui/dialog';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { TextareaModule } from '@openng/optimus-ui/textarea';
import { ButtonModule } from '@openng/optimus-ui/button';
import { AvatarUploader } from '@app/components/ui';
import { ToastModule } from '@openng/optimus-ui/toast';
import { MessageService } from '@openng/optimus-ui/api';
import { UserService } from '@app/services';
import { AuthService } from '@app/services/auth/auth.service';

@Component({
  imports: [
    DialogModule,
    ReactiveFormsModule,
    InputTextModule,
    TextareaModule,
    ButtonModule,
    AvatarUploader,
    ToastModule,
  ],
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.html',
  styleUrl: './edit-profile.scss',
  providers: [MessageService],
})
export class EditProfile {
  readonly visible = model(false);
  readonly profile = input<any | null>(null);
  readonly saved = output<any>();

  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);

  protected readonly isLoading = signal(false);

  form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    bio: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    avatar: new FormControl<File | null>(null),
  });

  constructor() {
    effect(() => {
      const p = this.profile();
      if (p && this.visible()) {
        this.form.patchValue({
          firstName: p.firstName ?? '',
          lastName: p.lastName ?? '',
          username: p.username ?? '',
          bio: p.bio ?? '',
          avatar: null,
        });
      }
    });
  }

  onfileSelected(file: File) {
    this.form.patchValue({ avatar: file });
  }

  getFormControl(controlName: string) {
    return this.form.get(controlName);
  }

  close() {
    this.visible.set(false);
    this.form.markAsPristine();
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    const data = this.form.getRawValue();

    this.userService.updateProfile(data).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.authService.updateUser(user);
        this.messageService.add({
          severity: 'success',
          summary: 'Perfil actualizado',
          detail: 'Los cambios se guardaron correctamente.',
        });
        this.saved.emit(user);
        this.close();
      },
      error: (error) => {
        this.isLoading.set(false);
        const detail = error?.error?.message || 'No pudimos actualizar el perfil.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail,
        });
      },
    });
  }
}
