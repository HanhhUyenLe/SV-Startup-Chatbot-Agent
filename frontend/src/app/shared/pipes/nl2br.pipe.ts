import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'nl2br',
  standalone: true
})
export class Nl2brPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(value: string | null | undefined): SafeHtml {
    if (!value) {
      return '';
    }
    
    // Convert line breaks to <br> tags
    const htmlValue = value
      .replace(/\n\n/g, '</p><p>')  // Double line breaks = new paragraph
      .replace(/\n/g, '<br>');       // Single line breaks = <br>
    
    // Wrap in paragraph tags
    const wrappedValue = `<p>${htmlValue}</p>`;
    
    // Sanitize and return
    return this.sanitizer.sanitize(1, wrappedValue) || '';
  }
}
