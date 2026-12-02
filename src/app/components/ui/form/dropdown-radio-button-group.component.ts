import {Component, Input, PipeTransform} from '@angular/core';
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { DropdownButtonComponent } from './dropdown-button.component';
import { RadioButtonGroupComponent } from './radio-button-group.component';

@Component({
    selector: 'app-dropdown-radio-button-group',
    imports: [
    ReactiveFormsModule,
    DropdownButtonComponent,
    RadioButtonGroupComponent,
],
    template: `
        <app-dropdown-button [buttonText]="textPipe?.transform(control.getRawValue()) ?? control.getRawValue()"
            [buttonColor]="buttonColor" [enabled]="enabled" [menuWidth]="menuWidth">

            <app-radio-button-group [ctrlName]="ctrlName" [buttonValues]="buttonValues" [textPipe]="textPipe"
                [control]="control" />
        </app-dropdown-button>
    `
})
// this component is just a short-hand for dropdown buttons whose dropdown menu contains a radio button group generated using a pipe,
// which is a common combination now.
export class DropdownRadioButtonComponent {
    // inputs for dropdown button
    @Input() buttonColor: string = "bg-secondary";
    @Input() enabled: boolean = true;
    @Input() menuWidth: number = 56;

    // inputs for radio group
    @Input({required: true}) ctrlName: string = "";
    @Input({required: true}) buttonValues: string[] | number[] = [];
    @Input() textPipe: PipeTransform | undefined;

    @Input({required: true}) control: FormControl = null!;

    protected readonly faChevronDown = faChevronDown;
    protected readonly faChevronUp = faChevronUp;
}