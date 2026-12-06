import { Component, inject } from '@angular/core';
import { AccountStatusService } from '@app/services/account-status/account-status.service';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DialogModule } from '@openng/optimus-ui/dialog';

@Component({
  imports: [ButtonModule, DialogModule],
  selector: 'app-account-deactivated-dialog',
  styleUrl: './account-deactivated-dialog.scss',
  templateUrl: './account-deactivated-dialog.html',
})
export class AccountDeactivatedDialog {
  protected readonly accountStatus = inject(AccountStatusService);
}
