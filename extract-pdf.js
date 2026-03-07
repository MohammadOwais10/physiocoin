const fs = require('fs');
const pdfParse = require('pdf-parse');

async function extractPDFContent() {
  try {
    const dataBuffer = fs.readFileSync('public/BusinessPlanPhysioCoin.pdf');
    const data = await pdfParse(dataBuffer);
    
    // Save the extracted text
    fs.writeFileSync('pdf-content.txt', data.text);
    console.log('PDF content extracted successfully!');
    console.log('First 1000 characters:');
    console.log(data.text.substring(0, 1000));
    console.log('\n--- Content saved to pdf-content.txt ---');
  } catch (error) {
    console.error('Error extracting PDF:', error);
  }
}

extractPDFContent();
