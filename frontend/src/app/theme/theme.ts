import { definePreset } from '@openng/optimus-ui-themes';
import Aura from '@openng/optimus-ui-themes/aura';
import {
  ButtonPreset,
  ConfirmDialogPreset,
  DialogPreset,
  GalleriaPreset,
  InputTextPreset,
  MenuPreset,
  PaginatorPreset,
  RadioButtonPreset,
  SelectButtonPreset,
  TextareaPreset,
  ToastPreset,
} from './components';
import { PopoverPreset } from './components/popover-present';
import { ToggleSwitchPreset } from './components/togglesswitch-present';
import { SelectPreset } from './components/select-present';

export const CustomPresent = definePreset(Aura, {
  components: {
    inputtext: InputTextPreset,
    button: ButtonPreset,
    textarea: TextareaPreset,
    dialog: DialogPreset,
    galleria: GalleriaPreset,
    selectbutton: SelectButtonPreset,
    menu: MenuPreset,
    select: SelectPreset,
    confirmdialog: ConfirmDialogPreset,
    popover: PopoverPreset,
    toggleswitch: ToggleSwitchPreset,
    radiobutton: RadioButtonPreset,
    toast: ToastPreset,
    paginator: PaginatorPreset,
  },
});
