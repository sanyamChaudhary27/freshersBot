const fs = require('fs');
const path = require('path');

const numbersPath = path.join(__dirname, 'numbers.txt');
const shouldNotPath = path.join(__dirname, 'should_not.txt');
const alreadyInPath = path.join(__dirname, 'already_in.txt');
const outputPath = path.join(__dirname, 'broadcast_list.json');

function cleanNumber(num) {
    // Remove +, spaces, periods, and dashes
    return num.trim().replace(/\+/g, '').replace(/\./g, '').replace(/-/g, '').replace(/\s+/g, '');
}

try {
    const rawNumbers = fs.readFileSync(numbersPath, 'utf8').split('\n').filter(line => line.trim());
    const rawExclude1 = fs.readFileSync(shouldNotPath, 'utf8').split('\n').filter(line => line.trim());
    const rawExclude2 = fs.readFileSync(alreadyInPath, 'utf8').split('\n').filter(line => line.trim());

    const cleanExclude = new Set([
        ...rawExclude1.map(cleanNumber),
        ...rawExclude2.map(cleanNumber)
    ]);
    
    const uniqueNumbers = new Set();

    rawNumbers.forEach(num => {
        const cleaned = cleanNumber(num);
        if (cleaned && !cleanExclude.has(cleaned)) {
            uniqueNumbers.add(cleaned);
        }
    });

    const result = Array.from(uniqueNumbers);
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));

    console.log(`Successfully cleaned and filtered numbers.`);
    console.log(`Total original: ${rawNumbers.length}`);
    console.log(`Total after cleaning (deduplicated & filtered): ${result.length}`);
    console.log(`Excluded from should_not: ${rawExclude1.length}`);
    console.log(`Excluded from already_in: ${rawExclude2.length}`);
    console.log(`Saved to: ${outputPath}`);

} catch (err) {
    console.error('Error processing files:', err.message);
}
