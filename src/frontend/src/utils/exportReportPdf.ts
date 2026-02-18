export async function exportReportPdf(
  element: HTMLElement,
  filename: string = 'performance-report.pdf'
): Promise<void> {
  try {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Failed to open print window. Please allow popups for this site.');
    }

    // Clone the element and its styles
    const clonedElement = element.cloneNode(true) as HTMLElement;
    
    // Get all stylesheets
    const styles = Array.from(document.styleSheets)
      .map((styleSheet) => {
        try {
          return Array.from(styleSheet.cssRules)
            .map((rule) => rule.cssText)
            .join('\n');
        } catch (e) {
          // Handle CORS issues with external stylesheets
          return '';
        }
      })
      .join('\n');

    // Create the print document
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${filename}</title>
          <style>
            ${styles}
            @media print {
              body {
                margin: 0;
                padding: 20px;
                background: white;
              }
              @page {
                size: A4;
                margin: 20mm;
              }
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.5;
              color: #000;
              background: white;
            }
          </style>
        </head>
        <body>
          ${clonedElement.outerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();

    // Wait for content to load
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        // Close the window after printing (user can cancel)
        setTimeout(() => {
          printWindow.close();
        }, 100);
      }, 250);
    };
  } catch (error) {
    console.error('Failed to generate PDF:', error);
    throw new Error('Failed to generate PDF report. Please try again or use JSON/CSV export.');
  }
}
