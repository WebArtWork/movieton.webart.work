import { Component } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { SAMPLE_MOVIES } from '../../shared/sample-movies';

/** Static preview of a results list for one sample search. */
@Component({
	imports: [TranslateDirective],
	templateUrl: './results.component.html',
})
export class ResultsComponent {
	protected readonly query = 'A dad leaves his daughter and flies through a wormhole';
	protected readonly movies = SAMPLE_MOVIES.slice(0, 5);
}
