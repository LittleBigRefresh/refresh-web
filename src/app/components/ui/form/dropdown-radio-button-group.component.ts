import {Component, Input, PipeTransform} from '@angular/core';
import {FormGroup, ReactiveFormsModule} from "@angular/forms";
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
        <app-dropdown-button [buttonText]="textPipe?.transform(value) ?? value"
            [buttonColor]="buttonColor" [enabled]="enabled" [menuWidth]="menuWidth" [buttonWidth]="buttonWidth">

            <app-radio-button-group content [ctrlName]="ctrlName" [buttonValues]="buttonValues" [textPipe]="textPipe"
                [form]="form" />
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
    @Input() buttonWidth: number = 42;

    // inputs for radio group
    @Input({required: true}) ctrlName: string = "";
    @Input({required: true}) buttonValues: string[] | number[] = [];
    @Input() textPipe: PipeTransform | undefined;

    @Input({required: true}) form: FormGroup = null!;
    value: string | number = 0;

    ngOnInit() {
        this.value = this.form.get(this.ctrlName)!.getRawValue();

        this.form.get(this.ctrlName)!.valueChanges.subscribe(value => {
            this.value = value;
        });
    }
}