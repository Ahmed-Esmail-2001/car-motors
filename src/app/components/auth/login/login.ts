import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly form = this.fb.nonNullable.group({
    login: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });
  submit() {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    this.auth
      .login({ username: value.login, email: value.login, password: value.password })
      .subscribe({
        next: () => {
          const url = this.route.snapshot.queryParamMap.get('returnUrl') || '/home';
          void this.router.navigateByUrl(url);
        },
        error: () => undefined,
      });
  }
}
